# MyPlaces

🌐 [English](README.md) · Español

![Portada de MyPlaces: tres pantallas de la app en iPhone con estética retro](docs/portada/portada.png)

| Descubre | Detalle | Tiempo y aire | Ciudades |
| :---: | :---: | :---: | :---: |
| <img src="docs/portada/01-descubre.png" width="190" alt="Descubre con fotos de Wikipedia pixeladas"> | <img src="docs/portada/02-detalle.png" width="190" alt="Vista previa de un lugar con su resumen"> | <img src="docs/portada/03-tiempo.png" width="190" alt="Previsión de 7 días y calidad del aire"> | <img src="docs/portada/04-ciudades.png" width="190" alt="Búsqueda de ciudades con banderas"> |

*Capturas del simulador iPhone 18 Pro (iOS 27.2) con Expo Go.*

Práctica 2 de Programación multimedia y dispositivos móviles. Aplicación con
React Native, Expo SDK 58 y JavaScript para guardar lugares y ciudades, con una
interfaz de estética retro: fuentes pixel, iconos en pixel art y fotos pasadas por
un filtro de 8 bits.

## Instalación y ejecución

Requisitos: Node.js compatible con Expo SDK 58 y pnpm. En el desarrollo se han
utilizado Node.js 24 y pnpm 12.18.0. Para el simulador iOS se necesita Xcode.

Desde la carpeta del proyecto:

```bash
pnpm install
pnpm run web
```

`pnpm install` ejecuta al final `setup-skia-web`, que copia `canvaskit.wasm` en
`public/`. Lo necesita la versión web para dibujar el filtro retro. No se sube al
repositorio: si falta, vuelve a ejecutar `pnpm install`.

Para abrir el simulador:

```bash
pnpm run ios
```

En la terminal de Expo, `Shift+i` permite elegir el iPhone 18 Pro. Un mismo servidor
sirve web e iOS; `w` abre la versión web. Para un iPhone físico, ejecutar `pnpm start`,
conectar el Mac y el móvil a la misma red y abrir el QR con Expo Go compatible con
SDK 58. Si el puerto está ocupado, utilizar el que indique Expo.

## Pantallas y estructura

- `app/index.jsx`: Mis lugares, lista de favoritos y acceso al detalle.
- `app/descobreix.jsx`: Descubre, ubicación y búsqueda de lugares cercanos.
- `app/mis-ciudades.jsx` y `app/ciutats.jsx`: ciudades guardadas y búsqueda de ciudades.
- `app/afegir.jsx`: formulario con validación del nombre.
- `app/detall/[id].jsx`: detalle con foto, tiempo, calidad del aire, resumen de
  Wikipedia, enlace a Google Maps y eliminación.
- `app/_layout.jsx`: navegación, fuentes y elementos compartidos.
- `components/`: tarjetas, barra inferior flotante, estado de conexión, botones e
  iconos retro, panel del tiempo (`WeatherPanel`) y banderas (`Bandera`).
- `components/RetroImage.jsx` e `ImatgeSkia.jsx`: filtro retro con un shader de
  Skia (pixelado, *dithering* Bayer y paleta de la app). En web, Skia se carga la
  primera vez que hace falta (`carregarSkia.web.js`).
- `constants/colors.js`: paleta, fuentes y parámetros de animación.
- `context/PlacesContext.jsx`: lista compartida y estado de red con NetInfo.
- `storage/placesStorage.js`: lectura y escritura con AsyncStorage.
- `services/`: consultas a las APIs.

Los lugares se recuperan al abrir la app. Se pueden añadir, eliminar y guardar
desde Descubre sin repetir su identificador. Las ciudades aparecen en su apartado
con la temperatura automática. Los resúmenes de Wikipedia se guardan como descripción.

Descubre permite filtrar por tipo (iglesias, plazas, parques, museos, monumentos,
castillos, universidades o playas) o buscar de todo con un radio de 1 a 100 km
elegido con un slider. Con un tipo no hay radio fijo: se muestran los 15 más
cercanos, ampliando la búsqueda hasta 100 km. Se pueden cargar más resultados sin
repetir los ya mostrados. Cada resultado indica la distancia y tiene botones para
guardarlo, ver su información sin guardarlo (vista previa) y abrirlo en Google Maps. El buscador de ciudades actualiza los
resultados mientras se escribe y muestra la bandera de cada país.

## APIs utilizadas

Todas las consultas se realizan con `fetch` mediante HTTPS y no requieren clave:

- [Wikidata Query Service](https://query.wikidata.org/) (SPARQL): lugares cercanos
  con artículo en la Wikipedia en español, ordenados por distancia, del tipo elegido
  y de sus subtipos directos. Sustituye a Wikipedia GeoSearch, cuyo radio máximo es
  de 10 km. Fuera del navegador se envía un `User-Agent` propio porque Wikidata
  rechaza los clientes sin identificar.
- [Wikipedia TextExtracts](https://www.mediawiki.org/wiki/Extension:TextExtracts):
  resúmenes de los artículos.
- [Wikipedia PageImages](https://www.mediawiki.org/wiki/Extension:PageImages): foto
  principal de cada lugar y su `pageid`.
- [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api): búsqueda de ciudades.
- [Open-Meteo Forecast](https://open-meteo.com/en/docs): tiempo actual (temperatura,
  sensación térmica, humedad, viento, estado del cielo) y previsión de 7 días con
  máximas, mínimas, probabilidad de lluvia, índice UV, amanecer y atardecer.
- [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api): índice
  europeo de calidad del aire (EAQI), PM2.5, PM10, ozono y NO2.
- [Flagpedia / flagcdn](https://flagpedia.net/download/api): imagen de la bandera a
  partir del código de país que devuelve Open-Meteo Geocoding. Se descartó REST
  Countries porque sus versiones gratuitas están retiradas y la v5 exige clave.

Las pantallas muestran carga, errores y resultados vacíos. Se incluye la fuente
de los datos; el detalle de Wikipedia enlaza el artículo y su licencia.

## Permisos y conectividad

Descubre pide ubicación en primer plano al pulsar **Buscar cerca de mí**. Muestra
latitud y longitud y busca los lugares automáticamente. Si se deniega el permiso,
informa del problema y mantiene disponibles los demás apartados. Si el permiso
está bloqueado en iOS o Android, ofrece abrir los ajustes de la app. Con Expo Go
se abren sus ajustes. En web el permiso se cambia desde los ajustes del sitio.

NetInfo muestra si hay conexión y, cuando está disponible, el tipo de red. Sin
conexión se bloquean las consultas remotas; los datos ya guardados y el formulario
siguen disponibles. Al recuperar la conexión, las temperaturas y los resúmenes
pendientes se vuelven a consultar.

## Cinco pruebas manuales

| Caso | Resultado esperado | Resultado obtenido y entorno |
| --- | --- | --- |
| Creación | Rechazar un nombre vacío y añadir un nombre válido. | Aparece el aviso y se guarda «Parque de prueba». Simulador iPhone 18 Pro. |
| Reinicio | Recuperar los lugares al cerrar y volver a abrir la app. | «Parque de prueba» reaparece tras cerrar Expo Go desde el selector de apps y reabrir MyPlaces. Simulador. |
| Ausencia de datos | Mostrar el mensaje de lista vacía sin errores. | Mensaje correcto en una sesión web aislada sin datos iniciales. |
| Error de red | Mostrar el estado sin conexión y evitar consultas. | Aviso de NetInfo y búsqueda deshabilitada con la desconexión simulada en web. |
| Permiso denegado | Mostrar un aviso y permitir usar el resto de la app. | Aviso correcto y acceso a Mis lugares con una respuesta de permiso denegado simulada en web. |

Las pruebas web usan una sesión de comprobación aislada, con estados simulados,
sin cambiar la red del Mac ni borrar los datos del simulador. También se ha
confirmado en iPhone físico el funcionamiento de la ubicación y la persistencia.

## Limitaciones

- Se ha probado en web, simulador iPhone 18 Pro con iOS 27.2 e iPhone físico.
  Android no se ha probado y no se ha generado un APK ni una versión de distribución.
- Cada instalación y navegador tiene sus propios datos locales.
- Las consultas externas necesitan Internet; el tipo de red puede no aparecer en web.
- El filtro de Wikidata puede omitir lugares con una clasificación más específica.
- En zonas con muchos datos (p. ej. Madrid), "Todo" a 100 km puede tardar unos 12 s;
  si Wikidata no responde en 30 s se muestra un aviso.
- El filtro retro, el tiempo, la calidad del aire, las banderas, el slider, los filtros
  por tipo y la vista previa se han probado en web; falta comprobarlos en el simulador y en un iPhone físico.
- En web, el filtro retro descarga CanvasKit (unos 8 MB) la primera vez que se usa.
- Las ciudades guardadas antes de añadir las banderas no tienen código de país y se
  muestran sin bandera hasta volver a guardarlas.
- Wikimedia limita las peticiones muy seguidas (HTTP 429); la app muestra un aviso.
- La ubicación es puntual, sin seguimiento en segundo plano.

## Evidencias

- [Capturas de las pantallas y pruebas](docs/entrega/capturas/).
- [Portada y capturas del diseño retro](docs/portada/); `portada.html` genera la portada.
