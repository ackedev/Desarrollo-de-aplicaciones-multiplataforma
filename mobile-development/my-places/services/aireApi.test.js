import assert from 'node:assert/strict';
import { test } from 'node:test';
import { consultarQualitatAire, nivellAire } from './aireApi.js';

test('devuelve el índice europeo y los contaminantes', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.match(url, /air-quality-api\.open-meteo\.com/);
    return { ok: true, json: async () => ({ current: { european_aqi: 21, pm2_5: 3.6, pm10: 7.8, ozone: 61, nitrogen_dioxide: 6.8 } }) };
  });
  assert.deepEqual(await consultarQualitatAire(39.57, 2.65), { index: 21, pm25: 3.6, pm10: 7.8, ozo: 61, no2: 6.8 });
});

test('rechaza HTTP fallido y datos sin índice', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 500 }));
  await assert.rejects(consultarQualitatAire(0, 0), /calidad del aire/);
  t.mock.restoreAll();
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({ current: {} }) }));
  await assert.rejects(consultarQualitatAire(0, 0), /No hay datos/);
});

test('clasifica el índice según la escala europea', () => {
  assert.equal(nivellAire(0).text, 'Buena');
  assert.equal(nivellAire(20).text, 'Buena');
  assert.equal(nivellAire(21).text, 'Aceptable');
  assert.equal(nivellAire(75).text, 'Mala');
  assert.equal(nivellAire(150).nivell, 5);
});
