import { completarAmbWikipedia, errorHttp, tipusVisitables } from './properApi.js';

// Categorías del filtro de Descubre. `tipus` son elementos de Wikidata.
// Buscamos el tipo y sus subtipos directos (P31/P279?): p. ej. "catedral"
// es un subtipo de "iglesia", así que sale al filtrar por iglesias.
export const CATEGORIES = [
    { id: 'tot', nom: 'Todo', icona: 'compass', tipus: Object.keys(tipusVisitables) },
    { id: 'esglesies', nom: 'Iglesias', icona: 'church', tipus: ['Q16970'] },
    { id: 'places', nom: 'Plazas', icona: 'plaza', tipus: ['Q174782'] },
    { id: 'parcs', nom: 'Parques', icona: 'tree', tipus: ['Q22698', 'Q1107656'] },
    { id: 'museus', nom: 'Museos', icona: 'columns', tipus: ['Q33506'] },
    { id: 'monuments', nom: 'Monumentos', icona: 'obelisk', tipus: ['Q4989906'] },
    { id: 'castells', nom: 'Castillos', icona: 'castle', tipus: ['Q23413', 'Q16560'] },
    { id: 'universitats', nom: 'Universidades', icona: 'cap', tipus: ['Q3918'] },
    { id: 'platges', nom: 'Playas', icona: 'wave', tipus: ['Q40080'] },
];

export const PER_PAGINA = 15;
// Con un filtro de tipo no hay radio fijo: probamos radios cada vez más
// grandes hasta llenar la página ("los más cercanos"). Más de 100 km hace
// que Wikidata tarde demasiado en zonas con muchos datos.
export const RADIS_EXPANSIO = [10, 40, 100];
const TEMPS_MAXIM_MS = 30000;

// Wikidata bloquea (HTTP 403) los clientes sin un User-Agent que los identifique.
// En el navegador no se puede cambiar (ya envía el suyo), así que solo lo
// añadimos fuera de él: app nativa y tests de Node.
const capcaleres = typeof document === 'undefined'
    ? { 'User-Agent': 'MyPlaces/1.0 (proyecto educativo de React Native)' }
    : {};

// Consulta SPARQL: lugares en un radio, de ciertos tipos, con artículo en la
// Wikipedia en español, ordenados por distancia. UNION en lugar de VALUES
// porque así el servidor la resuelve mucho más rápido (lo hemos medido).
export function construirConsulta({ latitude, longitude, radiKm, tipus, limit = PER_PAGINA, offset = 0 }) {
    const tipusUnion = tipus.map((id) => `{ ?item wdt:P31/wdt:P279? wd:${id} }`).join(' UNION ');
    return `SELECT DISTINCT ?item ?article ?coord ?dist WHERE {
  ${tipusUnion}
  SERVICE wikibase:around {
    ?item wdt:P625 ?coord.
    bd:serviceParam wikibase:center "Point(${longitude} ${latitude})"^^geo:wktLiteral;
      wikibase:radius "${radiKm}";
      wikibase:distance ?dist.
  }
  ?article schema:about ?item; schema:isPartOf <https://es.wikipedia.org/>.
} ORDER BY ?dist LIMIT ${limit} OFFSET ${offset}`;
}

function llegirPunt(wkt) {
    const coincidencia = /^Point\(([-\d.eE]+) ([-\d.eE]+)\)$/.exec(wkt ?? '');
    return coincidencia ? { lon: Number(coincidencia[1]), lat: Number(coincidencia[2]) } : null;
}

async function consultarWikidata(params) {
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(construirConsulta(params))}`;
    const controlador = new AbortController();
    const temporitzador = setTimeout(() => controlador.abort(), TEMPS_MAXIM_MS);

    let resposta;
    try {
        resposta = await fetch(url, { signal: controlador.signal, headers: capcaleres });
    } catch (error) {
        if (error?.name === 'AbortError') {
            throw new Error('La búsqueda está tardando demasiado. Prueba con un radio menor o un tipo concreto.');
        }
        throw error;
    } finally {
        clearTimeout(temporitzador);
    }
    if (resposta.status >= 500) {
        throw new Error('Wikidata no ha podido completar la búsqueda. Prueba con un radio menor o un tipo concreto.');
    }
    if (!resposta.ok) throw errorHttp('Wikidata', resposta);

    const files = (await resposta.json())?.results?.bindings;
    if (!Array.isArray(files)) throw new Error('Wikidata devolvió un formato inesperado.');

    // Un mismo lugar puede salir repetido si tiene varias coordenadas.
    const vistos = new Set();
    const llocs = files.flatMap((fila) => {
        const punt = llegirPunt(fila.coord?.value);
        const article = fila.article?.value;
        const dist = Number(fila.dist?.value);
        if (!punt || typeof article !== 'string' || !Number.isFinite(dist) || vistos.has(article)) return [];
        vistos.add(article);
        const titol = decodeURIComponent(article.split('/wiki/')[1] ?? '').replace(/_/g, ' ');
        return titol ? [{ titol, lat: punt.lat, lon: punt.lon, dist: dist * 1000 }] : [];
    });
    // `files.length` (antes de quitar repetidos) nos dice si la página venía llena.
    return { llocs, plena: files.length >= (params.limit ?? PER_PAGINA) };
}

// Busca una página de lugares y la devuelve con el mismo formato que usa la
// pantalla: { pageid, title, lat, lon, dist (metros), foto }.
export async function cercarLlocs({ latitude, longitude, categoria, radiKm, offset = 0 }) {
    let radi = radiKm;
    let resultat;

    if (categoria.id === 'tot') {
        resultat = await consultarWikidata({ latitude, longitude, radiKm: radi, tipus: categoria.tipus, offset });
    } else {
        // Como los resultados van ordenados por distancia, los de 10 km son
        // exactamente los primeros de 40 km: el mismo `offset` sirve al ampliar.
        for (let i = Math.max(RADIS_EXPANSIO.indexOf(radiKm), 0); i < RADIS_EXPANSIO.length; i++) {
            radi = RADIS_EXPANSIO[i];
            resultat = await consultarWikidata({ latitude, longitude, radiKm: radi, tipus: categoria.tipus, offset });
            if (resultat.plena) break;
        }
    }
    const files = resultat.llocs;

    const wikipedia = await completarAmbWikipedia(files.map((fila) => fila.titol));
    const llocs = files
        .filter((fila) => wikipedia[fila.titol])
        .map((fila) => ({
            pageid: wikipedia[fila.titol].pageid,
            title: fila.titol,
            lat: fila.lat,
            lon: fila.lon,
            dist: fila.dist,
            foto: wikipedia[fila.titol].foto,
        }));

    return { llocs, radiKm: radi, hiHaMes: resultat.plena };
}
