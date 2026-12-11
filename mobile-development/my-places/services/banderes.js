// REST Countries cerró sus versiones gratuitas (v1-v4) y la v5 pide cuenta y
// clave. Open-Meteo ya nos da el código ISO del país (country_code), así que
// pedimos la imagen a flagcdn.com, que es gratis y no necesita clave.
export function urlBandera(codiPais, amplada = 80) {
    if (typeof codiPais !== 'string' || !/^[a-z]{2}$/i.test(codiPais)) return null;
    return `https://flagcdn.com/w${amplada}/${codiPais.toLowerCase()}.png`;
}
