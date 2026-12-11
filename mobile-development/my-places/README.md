# MyPlaces

🌐 English · [Español](README.es.md)

![MyPlaces cover: three retro-styled app screens on iPhone](docs/portada/portada.png)

| Discover | Detail | Weather and air | Cities |
| :---: | :---: | :---: | :---: |
| <img src="docs/portada/01-descubre.png" width="190" alt="Discover with pixelated Wikipedia photos"> | <img src="docs/portada/02-detalle.png" width="190" alt="Place preview with its summary"> | <img src="docs/portada/03-tiempo.png" width="190" alt="7-day forecast and air quality"> | <img src="docs/portada/04-ciudades.png" width="190" alt="City search with flags"> |

*Screenshots from the iPhone 18 Pro simulator (iOS 27.2) with Expo Go. The app's
interface is in Spanish.*

**MyPlaces** is a mobile app to discover interesting places near you, save them and
check the weather in your cities, all with an 8-bit retro look. It combines seven
free public services (Wikidata, Wikipedia, Open-Meteo and flagcdn) and runs every
photo through a pixel-art filter computed on the phone's GPU.

It started as a *Multimedia and Mobile Device Programming* project and was later
fully redesigned. It is built with React Native, Expo SDK 58 and JavaScript, and runs
on iOS and the web.

## What you can do

- **Discover places near you.** Using your location, the app finds monuments,
  museums, squares, parks, churches, castles, universities or beaches that have an
  article on the Spanish Wikipedia.
  - **All**, with a slider to pick a radius from 1 to 100 km.
  - **By type**, with no fixed radius: it shows the 15 nearest and widens the search
    on its own (10, 40 and 100 km) until it finds them.
  - Each result comes with a **pixelated photo**, its distance and three buttons:
    **Save**, **Info** (a preview without saving) and **Google Maps**.
  - **Load more** brings the next batch without repeating places.
- **Open a place's page.** Photo, Wikipedia summary, coordinates, a Google Maps
  link, the current weather there and the air quality.
- **Follow your cities.** A search that updates as you type and shows each
  country's flag. Each saved city shows its temperature and a weather icon; its
  page includes the 7-day forecast.
- **Add places by hand** with a form that validates the name.
- **Use it offline.** Saved data stays available and an LED-style indicator shows
  the network status.

## Retro design

The goal was for it to feel like an 80s console while staying easy to use.

- **"Sunset" palette**: cream background, near-black ink and four accents (orange,
  mustard, teal and raspberry). It lives in a single file,
  [`constants/colors.js`](constants/colors.js).
- **Pixel typography**: *Silkscreen* for titles and buttons (chosen because it draws
  Spanish capital letters with accents and Ñ correctly) and *VT323* for long text.
- **Custom pixel-art icons**: each icon is an 8×8 grid written as text
  (`'##..##..'`) and drawn with `View`s, with no icon library. There are over 30 of
  them: weather, place types, navigation…
- **Hard shadows** with no blur, thick borders and buttons that "sink" onto their
  shadow when pressed, like a physical key.
- **Floating navigation bar** with a cursor that springs over to the active tab.
- **Fast, exaggerated animations**: staggered entrances, a *pop* when saving, a
  shake when the form has no name, a radar while searching and temperatures that
  bounce in. They all use React Native's `Animated` API and take under 300 ms.
- **Custom slider** built with `PanResponder`, with a track made of pixel blocks
  and a non-linear scale: the left half covers 1 to 25 km so short distances are
  easy to fine-tune.

## The pixel-art filter

Wikipedia photos and flags are not shown as they are: they go through a
**shader**, a small program the GPU runs once for every pixel on screen. It is
written in SkSL and runs with
[React Native Skia](https://shopify.github.io/react-native-skia/)
([`ImatgeSkia.jsx`](components/ImatgeSkia.jsx)).

1. **Pixelation.** The image is split into 4×4-point blocks and each block takes
   the colour of its centre.
2. **4×4 Bayer dithering.** An ordered noise pattern is added, the trick old
   consoles used to fake more colours than they had. It creates the checkered
   texture you see in the photos.
3. **App palette.** Each block is replaced with the closest colour from a 10-tone
   palette taken from the design itself, weighting red, green and blue by how the
   eye perceives them. That is why every photo ends up in the interface's colours.
4. **Flag mode.** For flags, each channel is reduced to 4 levels instead of using
   the palette, so they stay recognisable.

On iOS, Skia ships inside Expo Go. On the web it needs **CanvasKit** (WebAssembly,
about 8 MB), so it is downloaded the first time an image appears
([`carregarSkia.web.js`](components/carregarSkia.web.js)). Until then an empty
frame is shown, and if Skia fails to load the original photo is displayed.

## How the APIs are combined

None of the APIs needs a key. Each screen combines several so the result feels like
a single service:

**Discover**
1. `expo-location` provides the coordinates.
2. **Wikidata (SPARQL)** finds places of the chosen type within the radius, sorts
   them by distance and returns only those with a Spanish Wikipedia article.
3. **Wikipedia (PageImages)** turns the titles into identifiers (`pageid`) and
   returns each place's photo, all in one request.
4. **Skia** pixelates the photos.

**Place page**
- **Wikipedia (TextExtracts)**: article summary.
- **Open-Meteo Forecast**: current weather and 7-day forecast at the place's
  coordinates.
- **Open-Meteo Air Quality**: European air quality index and pollutants.
- **Google Maps**: a link with the coordinates that opens the Maps app.

**Cities**
1. **Open-Meteo Geocoding** finds the city and returns its country code.
2. **flagcdn** provides that country's flag, which also goes through the filter.
3. **Open-Meteo Forecast** provides the temperature and sky condition.

| API | What it is used for |
| --- | --- |
| [Wikidata Query Service](https://query.wikidata.org/) | Nearby places by type and distance (SPARQL) |
| [Wikipedia PageImages](https://www.mediawiki.org/wiki/Extension:PageImages) | Photo and `pageid` of each place |
| [Wikipedia TextExtracts](https://www.mediawiki.org/wiki/Extension:TextExtracts) | Article summary |
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | City search and country code |
| [Open-Meteo Forecast](https://open-meteo.com/en/docs) | Current weather and 7-day forecast |
| [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api) | EAQI index, PM2.5, PM10, ozone and NO2 |
| [flagcdn](https://flagpedia.net/download/api) | Flag image |

## Decisions and problems solved

- **From Wikipedia GeoSearch to Wikidata.** The first version used GeoSearch, which
  cannot search beyond 10 km. For the 100 km slider and the type filter, the app
  moved to SPARQL queries. Alternatives were measured first: matching a type with
  all its subtypes (`P279*`) took up to 38 s, while the type plus its direct
  subtypes (`P279?`) takes about 2 s. Joining types with `UNION` instead of
  `VALUES` took a 100 km search in Madrid from an error to about 12 s.
- **REST Countries.** It was the planned source for flags, but its free versions
  are retired and the new one needs a key that would be visible inside the app.
  Since Open-Meteo already returns the country code, flagcdn is used instead.
- **Skia on the web.** Skia creates its main object as soon as it is imported. If
  CanvasKit has not loaded yet, that object stays empty and the app crashes. The
  fix is to load CanvasKit first and then import the component with a dynamic
  `import()`. `.web.js` and `.js` files let each platform do its own thing.
- **Wikidata and the `User-Agent`.** Wikidata rejects (HTTP 403) clients that do
  not identify themselves. The browser already sends its own; on iOS the app sends
  a custom one.
- **Search as you type.** The app waits 300 ms without typing before calling the
  API (*debounce*) and discards late responses, so the one for "Pa" never replaces
  the one for "Palma".
- **Opening a place without saving it.** The place page receives the data through
  the route parameters and builds a preview. From there it can be saved with the
  summary already loaded.
- **Wikimedia limits.** If too many requests arrive in a row (HTTP 429) the app
  explains it, and if Wikidata takes more than 30 s it suggests a smaller radius.

## Tech stack

React Native 0.88 · Expo SDK 58 · Expo Router · React Native Skia · AsyncStorage ·
NetInfo · expo-location · expo-font (Silkscreen and VT323) · `node:test` for tests.

## Install and run

Requirements: Node.js compatible with Expo SDK 58, and pnpm. It was developed with
Node.js 24 and pnpm 12.18.0. The iOS simulator needs Xcode.

From the project folder:

```bash
pnpm install
pnpm run web
```

`pnpm install` runs `setup-skia-web` at the end, which copies `canvaskit.wasm` into
`public/`. The web version needs it for the retro filter. It is not committed; if it
is missing, run `pnpm install` again.

To open the simulator:

```bash
pnpm run ios
```

In the Expo terminal, `Shift+i` lets you pick the iPhone 18 Pro and `w` opens the
web version; one server serves both. For a physical iPhone, run `pnpm start`,
connect the Mac and the phone to the same network and scan the QR code with an
Expo Go build compatible with SDK 58. If the port is busy, use the one Expo suggests.

To run the service tests (31 tests):

```bash
pnpm test
```

## Structure

- `app/index.jsx`: My places, with the places and cities counters.
- `app/descobreix.jsx`: Discover, with the type filter, the slider and the results.
- `app/mis-ciudades.jsx` and `app/ciutats.jsx`: saved cities and city search.
- `app/afegir.jsx`: form to add a place.
- `app/detall/[id].jsx`: page for a place or city, saved or in preview.
- `app/_layout.jsx`: navigation, fonts and bottom bar.
- `components/`: the retro UI pieces (`RetroButton`, `RetroSlider`, `PixelIcon`,
  `Screen`, `FadeIn`, `BottomNavigation`…), cards, `WeatherPanel`, `Bandera` and
  the filter (`RetroImage`, `ImatgeSkia`, `carregarSkia`).
- `services/`: one layer per API (`descobrirApi`, `properApi`, `tempsAPI`,
  `aireApi`, `ciutatsApi`, `banderes`, `mapes`), each with its own tests.
- `context/PlacesContext.jsx`: shared list and network state via NetInfo.
- `storage/placesStorage.js`: persistence with AsyncStorage.
- `constants/colors.js`: palette, fonts and animation settings.

## Permissions and connectivity

Discover asks for foreground location when you tap **Search near me**. After a
search, changing the type or radius does not ask for GPS again. If permission is
denied, the app explains it and the other sections keep working. If it is blocked
on iOS or Android, it offers to open the settings (Expo Go's own settings when
running in Expo Go). On the web it is changed from the site settings.

NetInfo shows whether there is a connection and, when known, the network type.
Offline, remote requests are blocked, but saved data and the form remain
available. When the connection returns, pending temperatures and summaries reload.

## Five manual tests

| Case | Expected result | Actual result and environment |
| --- | --- | --- |
| Creation | Reject an empty name and add a valid one. | The warning appears and "Parque de prueba" is saved. iPhone 18 Pro simulator. |
| Restart | Restore the places after closing and reopening the app. | "Parque de prueba" reappears after closing Expo Go from the app switcher and reopening MyPlaces. Simulator. |
| No data | Show the empty-list message without errors. | Correct message in an isolated web session with no initial data. |
| Network error | Show the offline state and avoid requests. | NetInfo warning and search disabled with a simulated disconnection on web. |
| Permission denied | Show a warning and let the rest of the app be used. | Correct warning and access to My places with a simulated denied-permission response on web. |

The web tests use an isolated check session with simulated states, without changing
the Mac's network or deleting simulator data. Location and persistence were also
confirmed on a physical iPhone.

## Limitations

- Every feature was tested on the web and on the iPhone 18 Pro simulator (iOS 27.2);
  the pre-redesign version was also tested on a physical iPhone. Android was not
  tested and there is no APK or distribution build.
- In data-dense areas (for example Madrid), "All" at 100 km can take about 12 s.
- Only places with a Spanish Wikipedia article appear, and a place with a very
  specific Wikidata classification may be missed by its type.
- On the web, the retro filter downloads CanvasKit (about 8 MB) the first time.
- Cities saved before flags were added have no country code and show no flag until
  they are saved again.
- Each installation and browser keeps its own data. Location is read on demand,
  with no background tracking.

## Evidence

- [Screenshots of the screens and manual tests](docs/entrega/capturas/).
- [Cover and retro design screenshots](docs/portada/). The cover is generated from
  [`portada.html`](docs/portada/portada.html).
