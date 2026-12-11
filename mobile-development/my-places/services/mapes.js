import { Linking } from 'react-native';

// URL universal de Google Maps: abre la app si está instalada, si no la web.
export function urlGoogleMaps(latitude, longitude) {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}

export async function obrirGoogleMaps(latitude, longitude) {
  await Linking.openURL(urlGoogleMaps(latitude, longitude));
}

export function teCoordenades(lloc) {
  return Number.isFinite(lloc?.latitude) && Number.isFinite(lloc?.longitude);
}
