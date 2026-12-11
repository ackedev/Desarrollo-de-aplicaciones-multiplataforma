import assert from 'node:assert/strict';
import { test } from 'node:test';
import { consultarTemperatura } from './tempsAPI.js';

test('acepta temperaturas de cero y negativas', async (t) => {
    for (const temperatura of [0, -4.6]) {
        t.mock.method(globalThis, 'fetch', async () => ({
            ok: true, json: async () => ({ current: { temperature_2m: temperatura } }),
        }));
        assert.equal(await consultarTemperatura(40.4, -3.7), temperatura);
        t.mock.restoreAll();
    }
});

test('rechaza fallos HTTP y datos de temperatura ausentes', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => ({ ok: false }));
    await assert.rejects(consultarTemperatura(40.4, -3.7), /No se pudo consultar/);
    t.mock.restoreAll();
    t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({}) }));
    await assert.rejects(consultarTemperatura(40.4, -3.7), /temperatura válida/);
});

test('consultarTemps devuelve el tiempo actual y la previsión por días', async (t) => {
  const { consultarTemps } = await import('./tempsAPI.js');
  t.mock.method(globalThis, 'fetch', async (url) => {
    const params = new URL(url).searchParams;
    assert.equal(params.get('forecast_days'), '7');
    assert.equal(params.get('timezone'), 'auto');
    return { ok: true, json: async () => ({
      current: { temperature_2m: 14.2, apparent_temperature: 12, relative_humidity_2m: 70, wind_speed_10m: 9, weather_code: 3, is_day: 1 },
      daily: { time: ['2026-12-11'], weather_code: [61], temperature_2m_max: [16], temperature_2m_min: [8],
        precipitation_probability_max: [40], uv_index_max: [2], sunrise: ['2026-12-11T08:05'], sunset: ['2026-12-11T17:30'] },
    }) };
  });
  const temps = await consultarTemps(39.57, 2.65);
  assert.equal(temps.actual.temperatura, 14.2);
  assert.equal(temps.actual.esDia, true);
  assert.deepEqual(temps.dies[0], { data: '2026-12-11', codi: 61, maxima: 16, minima: 8, pluja: 40, uv: 2,
    sortidaSol: '2026-12-11T08:05', postaSol: '2026-12-11T17:30' });
});

test('consultarTemps rechaza respuestas sin datos actuales', async (t) => {
  const { consultarTemps } = await import('./tempsAPI.js');
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({ current: {}, daily: { time: [] } }) }));
  await assert.rejects(consultarTemps(0, 0), /formato inesperado/);
});

test('descriureTemps traduce los códigos WMO', async () => {
  const { descriureTemps } = await import('./tempsAPI.js');
  assert.deepEqual(descriureTemps(0, true), { text: 'Despejado', icona: 'sun' });
  assert.equal(descriureTemps(0, false).icona, 'moon');
  assert.equal(descriureTemps(63).icona, 'rain');
  assert.equal(descriureTemps(75).icona, 'snow');
  assert.equal(descriureTemps(95).text, 'Tormenta');
});
