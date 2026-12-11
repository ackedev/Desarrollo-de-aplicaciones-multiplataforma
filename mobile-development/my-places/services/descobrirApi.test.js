import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIES, construirConsulta, cercarLlocs } from './descobrirApi.js';

const tot = CATEGORIES.find((c) => c.id === 'tot');
const esglesies = CATEGORIES.find((c) => c.id === 'esglesies');

// Respuesta falsa de Wikidata con `n` filas a partir de la distancia `desde` (km).
const files = (n, desde = 0) => Array.from({ length: n }, (_, i) => ({
    article: { value: `https://es.wikipedia.org/wiki/Lugar_${desde + i}` },
    coord: { value: `Point(2.65 39.5${i})` },
    dist: { value: String(desde + i * 0.1) },
}));

// Simula Wikidata (según el radio pedido) y Wikipedia (devuelve un pageid por título).
function simular(t, perRadi) {
    const radis = [];
    t.mock.method(globalThis, 'fetch', async (url) => {
        const peticio = new URL(url);
        if (peticio.hostname === 'query.wikidata.org') {
            const consulta = peticio.searchParams.get('query');
            const radi = Number(/wikibase:radius "(\d+)"/.exec(consulta)[1]);
            radis.push(radi);
            return { ok: true, status: 200, json: async () => ({ results: { bindings: perRadi(radi, consulta) } }) };
        }
        const titols = peticio.searchParams.get('titles').split('|');
        return { ok: true, json: async () => ({ query: { pages: titols.map((title, i) => ({ pageid: 100 + i, title })) } }) };
    });
    return radis;
}

test('la consulta usa el radio, los tipos, el orden por distancia y la paginación', () => {
    const consulta = construirConsulta({ latitude: 39.57, longitude: 2.65, radiKm: 25, tipus: ['Q16970', 'Q2977'], offset: 30 });
    assert.match(consulta, /Point\(2\.65 39\.57\)/);
    assert.match(consulta, /wikibase:radius "25"/);
    assert.match(consulta, /\{ \?item wdt:P31\/wdt:P279\? wd:Q16970 \} UNION \{ \?item wdt:P31\/wdt:P279\? wd:Q2977 \}/);
    assert.match(consulta, /ORDER BY \?dist LIMIT 15 OFFSET 30/);
});

test('"Todo" busca con el radio del slider y convierte el resultado', async (t) => {
    const radis = simular(t, () => files(15));
    const { llocs, radiKm, hiHaMes } = await cercarLlocs({ latitude: 39.57, longitude: 2.65, categoria: tot, radiKm: 7 });
    assert.deepEqual(radis, [7]);
    assert.equal(radiKm, 7);
    assert.equal(hiHaMes, true);
    assert.deepEqual(llocs[1], { pageid: 101, title: 'Lugar 1', lat: 39.51, lon: 2.65, dist: 100, foto: null });
});

test('con un tipo amplía el radio hasta llenar la página', async (t) => {
    const radis = simular(t, (radi) => files(radi === 10 ? 4 : radi === 40 ? 9 : 15));
    const { llocs, radiKm, hiHaMes } = await cercarLlocs({ latitude: 39.57, longitude: 2.65, categoria: esglesies });
    assert.deepEqual(radis, [10, 40, 100]);
    assert.equal(radiKm, 100);
    assert.equal(llocs.length, 15);
    assert.equal(hiHaMes, true);
});

test('cargar más con un tipo sigue desde el último radio y puede ampliarlo', async (t) => {
    const radis = simular(t, (radi, consulta) => {
        assert.match(consulta, /OFFSET 15/);
        return files(radi === 40 ? 3 : 8);
    });
    const { radiKm, hiHaMes } = await cercarLlocs({ latitude: 39.57, longitude: 2.65, categoria: esglesies, radiKm: 40, offset: 15 });
    assert.deepEqual(radis, [40, 100]);
    assert.equal(radiKm, 100);
    assert.equal(hiHaMes, false);
});

test('quita lugares repetidos (varias coordenadas del mismo artículo)', async (t) => {
    simular(t, () => [...files(2), files(1)[0]]);
    const { llocs } = await cercarLlocs({ latitude: 0, longitude: 0, categoria: tot, radiKm: 5 });
    assert.equal(llocs.length, 2);
});

test('explica en castellano cuando Wikidata no puede completar la búsqueda', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 500 }));
    await assert.rejects(
        cercarLlocs({ latitude: 0, longitude: 0, categoria: tot, radiKm: 100 }),
        /Prueba con un radio menor/,
    );
});
