// Tipos de Wikidata que consideramos "lugares visitables" (búsqueda "Todo").
export const tipusVisitables = {
    Q570116: 'atracción turística',
    Q33506: 'museo',
    Q4989906: 'monumento',
    Q22698: 'parque',
    Q1107656: 'jardín',
    Q41176: 'edificio',
    Q12518: 'torre',
    Q174782: 'plaza',
    Q12280: 'puente',
    Q24354: 'teatro',
    Q16560: 'palacio',
    Q23413: 'castillo',
    Q16970: 'iglesia',
    Q2977: 'catedral',
    Q860861: 'escultura',
    Q179700: 'estatua',
    Q839954: 'yacimiento arqueológico',
};

// 429 = demasiadas peticiones seguidas: Wikimedia limita el ritmo de cada cliente.
export function errorHttp(servei, resposta) {
    if (resposta.status === 429) {
        return new Error(`${servei} está recibiendo demasiadas peticiones. Espera unos segundos y vuelve a intentarlo.`);
    }
    return new Error(`${servei} devolvió HTTP ${resposta.status}`);
}

// Convierte títulos de artículos en { títol: { pageid, foto } }. Wikidata nos da
// el título; la app necesita el pageid (para el id del favorito y el resumen).
export async function completarAmbWikipedia(titols, mida = 330) {
    if (titols.length === 0) return {};

    const resposta = await fetch(
        `https://es.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=${mida}&pilimit=50&redirects=1&titles=${encodeURIComponent(titols.join('|'))}&format=json&formatversion=2&origin=*`
    );
    if (!resposta.ok) throw errorHttp('Wikipedia', resposta);

    const consulta = (await resposta.json())?.query;
    if (!Array.isArray(consulta?.pages)) throw new Error('Wikipedia devolvió un formato inesperado.');

    // La API puede cambiar el título (normalizar mayúsculas o seguir redirecciones):
    // guardamos de qué título original viene cada página.
    const origen = new Map(titols.map((titol) => [titol, titol]));
    for (const canvi of [...(consulta.normalized ?? []), ...(consulta.redirects ?? [])]) {
        for (const [original, actual] of origen) {
            if (actual === canvi.from) origen.set(original, canvi.to);
        }
    }

    const perTitol = new Map(consulta.pages
        .filter((pagina) => Number.isInteger(pagina?.pageid) && !pagina.missing)
        .map((pagina) => [pagina.title, { pageid: pagina.pageid, foto: pagina.thumbnail?.source ?? null }]));

    return Object.fromEntries(titols
        .filter((titol) => perTitol.has(origen.get(titol)))
        .map((titol) => [titol, perTitol.get(origen.get(titol))]));
}

// Foto principal de cada artículo (miniatura). Devuelve { pageid: url }.
// Los artículos sin foto simplemente no aparecen en el resultado.
export async function consultarFotos(pageids, mida = 330) {
    const ids = pageids.filter((id) => Number.isInteger(id) && id > 0);
    if (ids.length === 0) return {};

    const resposta = await fetch(
        `https://es.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=${mida}&pilimit=50&pageids=${encodeURIComponent(ids.join('|'))}&format=json&formatversion=2&origin=*`
    );
    if (!resposta.ok) throw errorHttp('Wikipedia', resposta);

    const pagines = (await resposta.json())?.query?.pages;
    if (!Array.isArray(pagines)) throw new Error('Wikipedia devolvió un formato inesperado.');

    return Object.fromEntries(pagines
        .filter((pagina) => typeof pagina?.thumbnail?.source === 'string')
        .map((pagina) => [pagina.pageid, pagina.thumbnail.source]));
}

export async function consultarResumWikipedia(pageid) {
    if (!Number.isInteger(pageid) || pageid <= 0) {
        throw new Error('El identificador de Wikipedia no es válido.');
    }

    const resposta = await fetch(
        `https://es.wikipedia.org/w/api.php?action=query&prop=extracts&pageids=${pageid}&exintro=1&explaintext=1&exchars=1000&format=json&formatversion=2&origin=*`
    );

    if (!resposta.ok) {
        throw errorHttp('Wikipedia', resposta);
    }

    const dades = await resposta.json();
    const resum = dades?.query?.pages?.[0]?.extract;

    if (typeof resum !== 'string' || !resum.trim()) {
        throw new Error('No hay un resumen disponible para este artículo.');
    }

    return resum.trim();
}
