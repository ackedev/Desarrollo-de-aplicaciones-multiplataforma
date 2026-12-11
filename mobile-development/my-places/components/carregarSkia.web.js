import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

// Web: Skia funciona con CanvasKit (WebAssembly, ~8 MB en /public).
// El orden importa: primero cargamos CanvasKit y DESPUÉS importamos el
// componente que usa Skia. Si se importa antes, Skia se crea sin CanvasKit
// y falla con "Cannot read properties of undefined (reading 'RuntimeEffect')".
// Guardamos la promesa: aunque haya 10 fotos, solo se descarga una vez.
let promesa = null;
let component = null;

export const componentCarregat = () => component;

export function carregarImatgeSkia() {
  if (!promesa) {
    promesa = LoadSkiaWeb({ locateFile: (fitxer) => `/${fitxer}` })
      .then(() => import('./ImatgeSkia'))
      .then((modul) => {
        component = modul.default;
        return component;
      })
      .catch((error) => {
        promesa = null; // permite reintentarlo más tarde
        throw error;
      });
  }
  return promesa;
}
