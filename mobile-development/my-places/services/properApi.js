const tipusVisitables = {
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
function errorHttp(servei, resposta) {
    if (resposta.status === 429) {
        return new Error(`${servei} está recibiendo demasiadas peticiones. Espera unos segundos y vuelve a intentarlo.`);
    }
    return new Error(`${servei} devolvió HTTP ${resposta.status}`);
}

function idsPropietat(entitat, propietat) {
    const afirmacions = entitat?.claims?.[propietat] ?? [];
    if (!Array.isArray(afirmacions)) throw new Error('Wikidata devolvió un formato inesperado.');
    return afirmacions.map((afirmacio) => afirmacio.mainsnak?.datavalue?.value?.id)
        .filter((id) => typeof id === 'string' && /^Q\d+$/.test(id));
}

async function consultarEntitats(ids) {
    const entitats = {};
    for (let i = 0; i < ids.length; i += 50) {
        const resposta = await fetch(
            `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(ids.slice(i, i + 50).join('|'))}&props=claims&format=json&origin=*`
        );
        if (!resposta.ok) throw errorHttp('Wikidata', resposta);
        const dades = await resposta.json();
        if (!dades?.entities || typeof dades.entities !== 'object' || Array.isArray(dades.entities)) {
            throw new Error('Wikidata devolvió un formato inesperado.');
        }
        Object.assign(entitats, dades.entities);
    }
    return entitats;
}

// 1) Candidatos: artículos con coordenadas dentro del radio, ordenados por distancia.
//    Wikipedia permite un radio máximo de 10 km.
export async function cercarCandidats(latitude, longitude, radi = 2000, limit = 30, espera = 1200) {
    const radiValid = Math.min(Math.max(Math.round(radi), 10), 10000);
    const url = `https://es.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${encodeURIComponent(`${latitude}|${longitude}`)}&gsradius=${radiValid}&gslimit=${limit}&format=json&origin=*`;

    // El buscador de Wikipedia a veces responde "too busy" de forma puntual:
    // lo reintentamos hasta 2 veces antes de mostrar el error.
    let dades;
    for (let intent = 0; intent < 3; intent++) {
        const resposta = await fetch(url);
        if (!resposta.ok) throw errorHttp('Wikipedia', resposta);
        dades = await resposta.json();
        if (!String(dades?.error?.code ?? '').includes('too-busy')) break;
        if (intent < 2) await new Promise((resolve) => setTimeout(resolve, espera));
    }

    // Si después de los reintentos sigue saturado, lo explicamos en castellano.
    if (String(dades?.error?.code ?? '').includes('too-busy')) throw new Error('Wikipedia no puede buscar ahora mismo. Espera unos segundos y vuelve a intentarlo.');
    const llocs = dades?.query?.geosearch;

    if (!Array.isArray(llocs) || llocs.some((lloc) =>
        !Number.isInteger(lloc?.pageid) || typeof lloc.title !== 'string' ||
        !Number.isFinite(lloc.lat) || !Number.isFinite(lloc.lon)
    )) {
        throw new Error('Wikipedia devolvió un formato inesperado.');
    }

    return llocs;
}

// 2) Filtro: solo nos quedamos con los que Wikidata clasifica como visitables.
//    Recibe como mucho 50 candidatos (límite de pageids de la API).
export async function filtrarVisitables(llocs) {
    if (llocs.length === 0) return [];

    const propietats = await fetch(
        `https://es.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&pageids=${encodeURIComponent(llocs.map((lloc) => lloc.pageid).join('|'))}&format=json&formatversion=2&origin=*`
    );
    if (!propietats.ok) throw errorHttp('Wikipedia', propietats);
    const pagines = (await propietats.json())?.query?.pages;
    if (!Array.isArray(pagines)) throw new Error('Wikipedia devolvió un formato inesperado.');

    const idsPerPagina = new Map(pagines.map((pagina) => [pagina.pageid, pagina.pageprops?.wikibase_item]));
    const ids = [...new Set([...idsPerPagina.values()].filter((id) => typeof id === 'string' && /^Q\d+$/.test(id)))];
    const entitats = await consultarEntitats(ids);
    const tipus = [...new Set(Object.values(entitats).flatMap((entitat) => idsPropietat(entitat, 'P31')))];
    const classes = await consultarEntitats(tipus.filter((id) => !tipusVisitables[id]));

    // shortcut: solo tipos y subtipos inmediatos; ampliar si faltan categorías de lugares.
    return llocs.filter((lloc) => {
        const entitat = entitats[idsPerPagina.get(lloc.pageid)];
        return idsPropietat(entitat, 'P31').some((tipus) =>
            tipusVisitables[tipus] || idsPropietat(classes[tipus], 'P279').some((pare) => tipusVisitables[pare])
        );
    });
}

export async function cercarLlocsPropers(latitude, longitude, radi = 2000) {
    const llocs = await cercarCandidats(latitude, longitude, radi, 30);
    return (await filtrarVisitables(llocs)).slice(0, 10);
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
