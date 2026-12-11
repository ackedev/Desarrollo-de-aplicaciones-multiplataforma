import assert from 'node:assert/strict';
import { test } from 'node:test';
import { completarAmbWikipedia, consultarResumWikipedia, errorHttp } from './properApi.js';

test('consulta la introducción de un artículo como texto sin HTML', async (t) => {
    t.mock.method(globalThis, 'fetch', async (url) => {
        const params = new URL(url).searchParams;
        assert.equal(params.get('pageids'), '123');
        assert.equal(params.get('prop'), 'extracts');
        assert.equal(params.get('exintro'), '1');
        assert.equal(params.get('explaintext'), '1');
        assert.equal(params.get('origin'), '*');
        return { ok: true, json: async () => ({ query: { pages: [{ extract: ' Un monumento de París. ' }] } }) };
    });
    assert.equal(await consultarResumWikipedia(123), 'Un monumento de París.');
});

test('el resumen informa de fallos HTTP y de conexión', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
    await assert.rejects(consultarResumWikipedia(123), /Wikipedia.*503/);
    t.mock.restoreAll();
    t.mock.method(globalThis, 'fetch', async () => { throw new Error('Sin conexión'); });
    await assert.rejects(consultarResumWikipedia(123), /Sin conexión/);
});

test('rechaza un resumen vacío, una página ausente o un formato incorrecto', async (t) => {
    for (const dades of [{ query: { pages: [{ extract: '  ' }] } }, {}, { query: { pages: [{ extract: 123 }] } }]) {
        t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => dades }));
        await assert.rejects(consultarResumWikipedia(123), /No hay un resumen disponible/);
        t.mock.restoreAll();
    }
});

test('no consulta Wikipedia con un identificador inválido', async (t) => {
    const peticio = t.mock.method(globalThis, 'fetch');
    await assert.rejects(consultarResumWikipedia(NaN), /identificador/);
    assert.equal(peticio.mock.callCount(), 0);
});

test('consultarFotos devuelve solo los artículos que tienen foto', async (t) => {
  const { consultarFotos } = await import('./properApi.js');
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(new URL(url).searchParams.get('prop'), 'pageimages');
    return { ok: true, json: async () => ({ query: { pages: [
      { pageid: 1, thumbnail: { source: 'https://upload.wikimedia.org/a.jpg' } },
      { pageid: 2 },
    ] } }) };
  });
  assert.deepEqual(await consultarFotos([1, 2]), { 1: 'https://upload.wikimedia.org/a.jpg' });
});

test('consultarFotos no llama a la API sin identificadores válidos', async (t) => {
  const { consultarFotos } = await import('./properApi.js');
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({ ok: true }));
  assert.deepEqual(await consultarFotos([0, -1]), {});
  assert.equal(fetch.mock.callCount(), 0);
});

test('completarAmbWikipedia relaciona cada título con su pageid y su foto', async (t) => {
    t.mock.method(globalThis, 'fetch', async (url) => {
        const params = new URL(url).searchParams;
        assert.equal(params.get('titles'), 'plaza de Cort|Museo de Mallorca|No existe');
        return { ok: true, json: async () => ({ query: {
            normalized: [{ from: 'plaza de Cort', to: 'Plaza de Cort' }],
            pages: [
                { pageid: 1, title: 'Plaza de Cort', thumbnail: { source: 'https://upload.wikimedia.org/cort.jpg' } },
                { pageid: 2, title: 'Museo de Mallorca' },
                { title: 'No existe', missing: true },
            ],
        } }) };
    });
    assert.deepEqual(await completarAmbWikipedia(['plaza de Cort', 'Museo de Mallorca', 'No existe']), {
        'plaza de Cort': { pageid: 1, foto: 'https://upload.wikimedia.org/cort.jpg' },
        'Museo de Mallorca': { pageid: 2, foto: null },
    });
});

test('completarAmbWikipedia no llama a la API sin títulos', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => ({ ok: true }));
    assert.deepEqual(await completarAmbWikipedia([]), {});
    assert.equal(fetch.mock.callCount(), 0);
});

test('errorHttp explica el límite de peticiones (429)', () => {
    assert.match(errorHttp('Wikipedia', { status: 429 }).message, /demasiadas peticiones/);
    assert.equal(errorHttp('Wikidata', { status: 503 }).message, 'Wikidata devolvió HTTP 503');
});
