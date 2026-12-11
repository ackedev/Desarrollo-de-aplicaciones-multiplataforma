// Calidad del aire de Open-Meteo (índice europeo EAQI y contaminantes).
export async function consultarQualitatAire(latitude, longitude) {
    const resposta = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide`
    );
    if (!resposta.ok) throw new Error('No se pudo consultar la calidad del aire.');

    const actual = (await resposta.json())?.current;
    if (!Number.isFinite(actual?.european_aqi)) {
        throw new Error('No hay datos de calidad del aire para esta zona.');
    }

    return {
        index: actual.european_aqi,
        pm25: actual.pm2_5,
        pm10: actual.pm10,
        ozo: actual.ozone,
        no2: actual.nitrogen_dioxide,
    };
}

// Escala oficial del índice europeo (0-20 bueno … >100 extremadamente malo).
export function nivellAire(index) {
    if (index <= 20) return { text: 'Buena', nivell: 0 };
    if (index <= 40) return { text: 'Aceptable', nivell: 1 };
    if (index <= 60) return { text: 'Moderada', nivell: 2 };
    if (index <= 80) return { text: 'Mala', nivell: 3 };
    if (index <= 100) return { text: 'Muy mala', nivell: 4 };
    return { text: 'Extremadamente mala', nivell: 5 };
}
