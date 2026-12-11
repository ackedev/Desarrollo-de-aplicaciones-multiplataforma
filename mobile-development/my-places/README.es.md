# MyPlaces

🌐 [English](README.md) · Español

![Portada de MyPlaces: tres pantallas de la app en iPhone con estética retro](docs/portada/portada.png)

| Descubre | Detalle | Tiempo y aire | Ciudades |
| :---: | :---: | :---: | :---: |
| <img src="docs/portada/01-descubre.png" width="190" alt="Descubre con fotos de Wikipedia pixeladas"> | <img src="docs/portada/02-detalle.png" width="190" alt="Vista previa de un lugar con su resumen"> | <img src="docs/portada/03-tiempo.png" width="190" alt="Previsión de 7 días y calidad del aire"> | <img src="docs/portada/04-ciudades.png" width="190" alt="Búsqueda de ciudades con banderas"> |

*Capturas del simulador iPhone 18 Pro (iOS 27.2) con Expo Go.*

**MyPlaces** es una app móvil para descubrir los lugares interesantes que tienes
cerca, guardarlos y consultar el tiempo de tus ciudades, todo con una estética
retro de 8 bits. Combina siete servicios públicos y gratuitos (Wikidata, Wikipedia,
Open-Meteo y flagcdn) y pasa cada foto por un filtro de pixel art que se calcula en
la GPU del móvil.

Empezó como un proyecto de *Programación multimedia y dispositivos móviles* y
después se rediseñó por completo. Está hecha con React Native, Expo SDK 58 y
JavaScript, y funciona en iOS y en web.

## Qué puedes hacer

- **Descubrir lugares cerca de ti.** Con tu ubicación, la app busca monumentos,
  museos, plazas, parques, iglesias, castillos, universidades o playas que tengan
  artículo en la Wikipedia en español.
  - **Todo**, con un slider para elegir el radio entre 1 y 100 km.
  - **Por tipo**, sin radio fijo: muestra los 15 más cercanos y amplía la búsqueda
    sola (10, 40 y 100 km) hasta encontrarlos.
  - Cada resultado trae su **foto pixelada**, la distancia y tres botones:
    **Guardar**, **Info** (vista previa sin guardarlo) y **Google Maps**.
  - **Cargar más** trae la siguiente tanda sin repetir lugares.
- **Ver la ficha de un lugar.** Foto, resumen de Wikipedia, coordenadas, enlace a
  Google Maps, el tiempo que hace allí y la calidad del aire.
- **Seguir tus ciudades.** Buscador que actualiza los resultados mientras
  escribes, con la bandera de cada país. Cada ciudad guardada muestra su
  temperatura y un icono del tiempo; su ficha incluye la previsión de 7 días.
- **Añadir sitios a mano** con un formulario que valida el nombre.
- **Usarla sin conexión.** Lo guardado sigue disponible y un indicador tipo LED
  avisa del estado de la red.

## Diseño retro

La idea era que pareciera una consola de los 80 sin dejar de ser cómoda de usar.

- **Paleta "sunset"**: fondo crema, tinta casi negra y cuatro acentos (naranja,
  mostaza, verde azulado y frambuesa). Está definida en un solo archivo,
  [`constants/colors.js`](constants/colors.js).
- **Tipografía pixel**: *Silkscreen* para títulos y botones (se eligió porque
  dibuja bien la Ñ y las tildes en mayúscula) y *VT323* para los textos largos.
- **Iconos en pixel art propios**: cada icono es una cuadrícula de 8×8 escrita
  como texto (`'##..##..'`) y dibujada con `View`s, sin librerías de iconos. Hay
  más de 30: tiempo, tipos de lugar, navegación…
- **Sombras sólidas** sin desenfoque, bordes gruesos y botones que se "hunden"
  sobre su sombra al pulsarlos, como una tecla física.
- **Barra de navegación flotante** con un cursor que se desliza con efecto muelle
  hasta la pestaña activa.
- **Animaciones rápidas y exageradas**: entradas en cascada, *pop* al guardar,
  sacudida del formulario si falta el nombre, radar mientras busca y temperaturas
  que aparecen con rebote. Todas usan la API `Animated` de React Native y duran
  menos de 300 ms.
- **Slider propio** hecho con `PanResponder`, con la pista en bloques de píxeles y
  una escala no lineal: la mitad izquierda cubre de 1 a 25 km, para poder afinar
  las distancias cortas.

## El filtro pixel art

Las fotos de Wikipedia y las banderas no se muestran tal cual: pasan por un
**shader**, un pequeño programa que la GPU ejecuta una vez por cada píxel de la
pantalla. Está escrito en SkSL y se ejecuta con
[React Native Skia](https://shopify.github.io/react-native-skia/)
([`ImatgeSkia.jsx`](components/ImatgeSkia.jsx)).

1. **Pixelado.** La imagen se divide en bloques de 4×4 puntos y cada bloque toma
   el color de su centro.
2. **Dithering Bayer 4×4.** Se suma un patrón de ruido ordenado, la técnica de las
   consolas antiguas para simular más colores de los que hay. Es la textura de
   cuadritos que se ve en las fotos.
3. **Paleta de la app.** Cada bloque se sustituye por el color más parecido de
   una paleta de 10 tonos sacada del propio diseño, ponderando el verde, el rojo
   y el azul según cómo los percibe el ojo. Por eso cualquier foto acaba con los
   colores de la interfaz.
4. **Modo bandera.** Con las banderas se reduce cada canal a 4 niveles en vez de
   usar la paleta, para que se sigan reconociendo.

En iOS Skia viene dentro de Expo Go. En web necesita **CanvasKit** (WebAssembly,
unos 8 MB), así que se descarga la primera vez que aparece una imagen
([`carregarSkia.web.js`](components/carregarSkia.web.js)). Mientras tanto se ve
un marco vacío y, si Skia no carga, se muestra la foto original.

## Cómo se combinan las APIs

Ninguna API necesita clave. Cada pantalla combina varias para que el resultado
parezca un único servicio:

**Descubre**
1. `expo-location` da las coordenadas.
2. **Wikidata (SPARQL)** busca los lugares del tipo elegido en el radio, los
   ordena por distancia y devuelve solo los que tienen artículo en la Wikipedia en
   español.
3. **Wikipedia (PageImages)** convierte los títulos en identificadores (`pageid`)
   y devuelve la foto de cada lugar, todo en una sola petición.
4. **Skia** pixela las fotos.

**Ficha de un lugar**
- **Wikipedia (TextExtracts)**: resumen del artículo.
- **Open-Meteo Forecast**: tiempo actual y previsión de 7 días en las
  coordenadas del lugar.
- **Open-Meteo Air Quality**: índice europeo de calidad del aire y contaminantes.
- **Google Maps**: un enlace con las coordenadas que abre la app de Maps.

**Ciudades**
1. **Open-Meteo Geocoding** busca la ciudad y devuelve el código de su país.
2. **flagcdn** da la bandera de ese país, que también pasa por el filtro.
3. **Open-Meteo Forecast** da la temperatura y el estado del cielo.

| API | Para qué se usa |
| --- | --- |
| [Wikidata Query Service](https://query.wikidata.org/) | Lugares cercanos por tipo y distancia (SPARQL) |
| [Wikipedia PageImages](https://www.mediawiki.org/wiki/Extension:PageImages) | Foto y `pageid` de cada lugar |
| [Wikipedia TextExtracts](https://www.mediawiki.org/wiki/Extension:TextExtracts) | Resumen del artículo |
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | Búsqueda de ciudades y código de país |
| [Open-Meteo Forecast](https://open-meteo.com/en/docs) | Tiempo actual y previsión de 7 días |
| [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api) | Índice EAQI, PM2.5, PM10, ozono y NO2 |
| [flagcdn](https://flagpedia.net/download/api) | Imagen de la bandera |

## Decisiones y problemas resueltos

- **De Wikipedia GeoSearch a Wikidata.** La primera versión usaba GeoSearch, que
  no permite buscar a más de 10 km. Para el slider de 100 km y el filtro por tipo
  se pasó a consultas SPARQL. Antes se midieron alternativas: buscar el tipo con
  todos sus subtipos (`P279*`) tardaba hasta 38 s, mientras que el tipo más sus
  subtipos directos (`P279?`) tarda unos 2 s. Unir los tipos con `UNION` en vez de
  `VALUES` llevó una búsqueda de 100 km en Madrid de error a unos 12 s.
- **REST Countries.** Era la opción prevista para las banderas, pero sus versiones
  gratuitas están retiradas y la nueva pide una clave que quedaría visible dentro
  de la app. Como Open-Meteo ya da el código del país, se usa flagcdn.
- **Skia en web.** Skia crea su objeto principal en el momento de importarse. Si
  CanvasKit aún no se ha cargado, ese objeto se queda vacío y la app falla. La
  solución es cargar CanvasKit primero y después importar el componente con
  `import()` dinámico. Se usan archivos `.web.js` y `.js` para que cada
  plataforma haga lo suyo.
- **Wikidata y el `User-Agent`.** Wikidata rechaza (HTTP 403) a los clientes que
  no se identifican. El navegador ya envía el suyo; en iOS la app manda uno propio.
- **Búsqueda mientras escribes.** Se espera 300 ms sin teclear antes de llamar a
  la API (*debounce*) y se descartan las respuestas que llegan tarde, para que la
  de "Pa" no sustituya a la de "Palma".
- **Abrir un lugar sin guardarlo.** La ficha recibe los datos por los parámetros
  de la ruta y monta una vista previa. Desde ahí se puede guardar con el resumen
  ya cargado.
- **Límites de Wikimedia.** Si llegan demasiadas peticiones seguidas (HTTP 429) la
  app lo explica en castellano, y si Wikidata tarda más de 30 s, sugiere reducir
  el radio.

## Tecnologías

React Native 0.88 · Expo SDK 58 · Expo Router · React Native Skia · AsyncStorage ·
NetInfo · expo-location · expo-font (Silkscreen y VT323) · `node:test` para los
tests.

## Instalación y ejecución

Requisitos: Node.js compatible con Expo SDK 58 y pnpm. Se ha desarrollado con
Node.js 24 y pnpm 12.18.0. Para el simulador de iOS hace falta Xcode.

Desde la carpeta del proyecto:

```bash
pnpm install
pnpm run web
```

`pnpm install` ejecuta al final `setup-skia-web`, que copia `canvaskit.wasm` en
`public/`. La versión web lo necesita para el filtro retro. No se sube al
repositorio; si falta, vuelve a ejecutar `pnpm install`.

Para abrir el simulador:

```bash
pnpm run ios
```

En la terminal de Expo, `Shift+i` permite elegir el iPhone 18 Pro y `w` abre la
versión web; un mismo servidor sirve las dos. Para un iPhone físico, ejecuta
`pnpm start`, conecta el Mac y el móvil a la misma red y abre el QR con una
versión de Expo Go compatible con SDK 58. Si el puerto está ocupado, usa el que
indique Expo.

Para pasar los tests de los servicios (31 pruebas):

```bash
pnpm test
```

## Estructura

- `app/index.jsx`: Mis lugares, con los marcadores de lugares y ciudades.
- `app/descobreix.jsx`: Descubre, con el filtro por tipo, el slider y los resultados.
- `app/mis-ciudades.jsx` y `app/ciutats.jsx`: ciudades guardadas y buscador.
- `app/afegir.jsx`: formulario para añadir un lugar.
- `app/detall/[id].jsx`: ficha de un lugar o ciudad, guardado o en vista previa.
- `app/_layout.jsx`: navegación, fuentes y barra inferior.
- `components/`: piezas de la interfaz retro (`RetroButton`, `RetroSlider`,
  `PixelIcon`, `Screen`, `FadeIn`, `BottomNavigation`…), tarjetas, `WeatherPanel`,
  `Bandera` y el filtro (`RetroImage`, `ImatgeSkia`, `carregarSkia`).
- `services/`: una capa por API (`descobrirApi`, `properApi`, `tempsAPI`,
  `aireApi`, `ciutatsApi`, `banderes`, `mapes`), cada una con sus tests.
- `context/PlacesContext.jsx`: lista compartida y estado de la red con NetInfo.
- `storage/placesStorage.js`: guardado con AsyncStorage.
- `constants/colors.js`: paleta, fuentes y parámetros de animación.

## Permisos y conectividad

Descubre pide la ubicación en primer plano al pulsar **Buscar cerca de mí**.
Después de una búsqueda, cambiar el tipo o el radio no vuelve a pedir el GPS. Si
se deniega el permiso, la app lo explica y el resto de apartados sigue
funcionando. Si está bloqueado en iOS o Android, ofrece abrir los ajustes (con
Expo Go se abren los de Expo Go). En web se cambia desde los ajustes del sitio.

NetInfo indica si hay conexión y, cuando lo sabe, el tipo de red. Sin conexión se
bloquean las consultas remotas, pero los datos guardados y el formulario siguen
disponibles. Al volver la conexión se recargan las temperaturas y los resúmenes
pendientes.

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
confirmado en un iPhone físico que la ubicación y el guardado funcionan.

## Limitaciones

- Todas las funcionalidades se han probado en web y en el simulador iPhone 18 Pro
  (iOS 27.2); la versión anterior al rediseño también en un iPhone físico. Android
  no se ha probado y no hay APK ni versión de distribución.
- En zonas con muchos datos (por ejemplo Madrid), "Todo" a 100 km puede tardar
  unos 12 s.
- Solo aparecen lugares con artículo en la Wikipedia en español, y un lugar con
  una clasificación muy específica en Wikidata puede quedar fuera de su tipo.
- En web, el filtro retro descarga CanvasKit (unos 8 MB) la primera vez.
- Las ciudades guardadas antes de añadir las banderas no tienen código de país y
  se ven sin bandera hasta que se vuelven a guardar.
- Cada instalación y cada navegador guardan sus propios datos. La ubicación se
  lee en el momento, sin seguimiento en segundo plano.

## Evidencias

- [Capturas de las pantallas y pruebas manuales](docs/entrega/capturas/).
- [Portada y capturas del diseño retro](docs/portada/). La portada se genera a
  partir de [`portada.html`](docs/portada/portada.html).
