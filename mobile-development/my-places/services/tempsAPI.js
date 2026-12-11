export async function consultarTemperatura(latitude, longitude) {

const resposta = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`
);

if (!resposta.ok) {
    throw new Error('No se pudo consultar la temperatura.');
}
    const dades = await resposta.json();
    const temperatura = dades.current?.temperature_2m;

    if (!Number.isFinite(temperatura)) {
        throw new Error('La API no devolvió una temperatura válida.');
    }

    return temperatura;

}

// Códigos WMO que usa Open-Meteo → texto + icono pixel.
// https://open-meteo.com/en/docs (apartado "WMO Weather interpretation codes")
export function descriureTemps(codi, esDia = true) {
    if (codi === 0) return { text: 'Despejado', icona: esDia ? 'sun' : 'moon' };
    if (codi <= 2) return { text: 'Poco nuboso', icona: esDia ? 'sun' : 'moon' };
    if (codi === 3) return { text: 'Nublado', icona: 'cloud' };
    if (codi === 45 || codi === 48) return { text: 'Niebla', icona: 'fog' };
    if (codi >= 51 && codi <= 67) return { text: 'Lluvia', icona: 'rain' };
    if (codi >= 71 && codi <= 77) return { text: 'Nieve', icona: 'snow' };
    if (codi >= 80 && codi <= 82) return { text: 'Chubascos', icona: 'rain' };
    if (codi === 85 || codi === 86) return { text: 'Chubascos de nieve', icona: 'snow' };
    if (codi >= 95) return { text: 'Tormenta', icona: 'storm' };
    return { text: 'Variable', icona: 'cloud' };
}

const numero = (valor) => Number.isFinite(valor);

// Tiempo actual + previsión de 7 días en una sola petición.
export async function consultarTemps(latitude, longitude) {
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',
        timezone: 'auto',
        forecast_days: '7',
    });
    const resposta = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!resposta.ok) throw new Error('No se pudo consultar el tiempo.');

    const { current, daily } = await resposta.json();
    if (!current || !numero(current.temperature_2m) || !numero(current.weather_code) ||
        !daily || !Array.isArray(daily.time)) {
        throw new Error('La API del tiempo devolvió un formato inesperado.');
    }

    return {
        actual: {
            temperatura: current.temperature_2m,
            sensacio: current.apparent_temperature,
            humitat: current.relative_humidity_2m,
            vent: current.wind_speed_10m,
            codi: current.weather_code,
            esDia: current.is_day === 1,
        },
        dies: daily.time.map((data, i) => ({
            data,
            codi: daily.weather_code?.[i],
            maxima: daily.temperature_2m_max?.[i],
            minima: daily.temperature_2m_min?.[i],
            pluja: daily.precipitation_probability_max?.[i],
            uv: daily.uv_index_max?.[i],
            sortidaSol: daily.sunrise?.[i],
            postaSol: daily.sunset?.[i],
        })),
    };
}
