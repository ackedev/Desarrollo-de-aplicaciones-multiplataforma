# MyPlaces

🌐 English · [Español](README.es.md)

![MyPlaces cover: three retro-styled app screens on iPhone](docs/portada/portada.png)

| Discover | Detail | Weather and air | Cities |
| :---: | :---: | :---: | :---: |
| <img src="docs/portada/01-descubre.png" width="190" alt="Discover with pixelated Wikipedia photos"> | <img src="docs/portada/02-detalle.png" width="190" alt="Place preview with its summary"> | <img src="docs/portada/03-tiempo.png" width="190" alt="7-day forecast and air quality"> | <img src="docs/portada/04-ciudades.png" width="190" alt="City search with flags"> |

*Screenshots from the iPhone 18 Pro simulator (iOS 27.2) with Expo Go.*

Assignment 2 of *Multimedia and Mobile Device Programming*. A React Native app
built with Expo SDK 58 and JavaScript to save places and cities, with a retro look:
pixel fonts, pixel-art icons and photos run through an 8-bit filter.

## Install and run

Requirements: Node.js compatible with Expo SDK 58, and pnpm. It was developed with
Node.js 24 and pnpm 12.18.0. The iOS simulator needs Xcode.

From the project folder:

```bash
pnpm install
pnpm run web
```

`pnpm install` runs `setup-skia-web` at the end, which copies `canvaskit.wasm` into
`public/`. The web version needs it to draw the retro filter. It is not committed: if
it is missing, run `pnpm install` again.

To open the simulator:

```bash
pnpm run ios
```

In the Expo terminal, `Shift+i` lets you pick the iPhone 18 Pro. A single server
serves both web and iOS; press `w` to open the web version. For a physical iPhone,
run `pnpm start`, connect the Mac and the phone to the same network and scan the QR
code with an Expo Go build compatible with SDK 58. If the port is busy, use the one
Expo suggests.

## Screens and structure

- `app/index.jsx`: My places, favourites list and access to the detail screen.
- `app/descobreix.jsx`: Discover, location and nearby place search.
- `app/mis-ciudades.jsx` and `app/ciutats.jsx`: saved cities and city search.
- `app/afegir.jsx`: add form with name validation.
- `app/detall/[id].jsx`: detail with photo, weather, air quality, Wikipedia summary,
  Google Maps link and delete.
- `app/_layout.jsx`: navigation, fonts and shared elements.
- `components/`: cards, floating bottom bar, connection status, retro buttons and
  icons, weather panel (`WeatherPanel`) and flags (`Bandera`).
- `components/RetroImage.jsx` and `ImatgeSkia.jsx`: retro filter built with a Skia
  shader (pixelation, Bayer dithering and the app palette). On web, Skia is loaded
  the first time it is needed (`carregarSkia.web.js`).
- `constants/colors.js`: palette, fonts and animation settings.
- `context/PlacesContext.jsx`: shared place list and network state via NetInfo.
- `storage/placesStorage.js`: reading and writing with AsyncStorage.
- `services/`: API requests.

Places are restored when the app opens. They can be added, deleted and saved from
Discover without duplicating their identifier. Cities appear in their own section with
the current temperature. Wikipedia summaries are saved as the description.

Discover can filter by type (churches, squares, parks, museums, monuments, castles,
universities or beaches) or search everything within a 1-100 km radius picked with a
slider. With a type there is no fixed radius: it shows the 15 nearest, widening the
search up to 100 km. More results can be loaded without repeating the ones already
shown. Each result shows its distance and has buttons to save it, view its information
without saving it (preview) and open it in Google Maps. City search updates the results while you type
and shows each country's flag.

## APIs used

All requests use `fetch` over HTTPS and need no API key:

- [Wikidata Query Service](https://query.wikidata.org/) (SPARQL): nearby places with
  a Spanish Wikipedia article, sorted by distance, of the chosen type and its direct
  subtypes. It replaces Wikipedia GeoSearch, whose maximum radius is 10 km. Outside the
  browser a custom `User-Agent` is sent because Wikidata rejects unidentified clients.
- [Wikipedia TextExtracts](https://www.mediawiki.org/wiki/Extension:TextExtracts):
  article summaries.
- [Wikipedia PageImages](https://www.mediawiki.org/wiki/Extension:PageImages): main
  photo of each place and its `pageid`.
- [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api): city search.
- [Open-Meteo Forecast](https://open-meteo.com/en/docs): current weather (temperature,
  feels-like, humidity, wind, sky condition) and a 7-day forecast with highs, lows,
  chance of rain, UV index, sunrise and sunset.
- [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api): European
  air quality index (EAQI), PM2.5, PM10, ozone and NO2.
- [Flagpedia / flagcdn](https://flagpedia.net/download/api): flag image from the
  country code returned by Open-Meteo Geocoding. REST Countries was dropped because its
  free versions are retired and v5 requires an API key.

Screens show loading, error and empty-result states. The data source is credited, and
the Wikipedia detail links to the article and its licence.

## Permissions and connectivity

Discover asks for foreground location when you tap **Search near me**. It shows
latitude and longitude and searches for places automatically. If permission is denied,
it reports the problem and keeps the other sections available. If permission is blocked
on iOS or Android, it offers to open the app settings (Expo Go settings when running in
Expo Go). On web, the permission is changed from the site settings.

NetInfo shows whether there is a connection and, when available, the network type.
Offline, remote requests are blocked; saved data and the form remain available. When
the connection returns, pending temperatures and summaries are requested again.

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

- Tested on web, the iPhone 18 Pro simulator with iOS 27.2 and a physical iPhone.
  Android was not tested and no APK or distribution build was generated.
- Each installation and browser has its own local data.
- External requests need Internet; the network type may not appear on web.
- The Wikidata filter may omit places with a more specific classification.
- In data-dense areas (e.g. Madrid), "All" at 100 km can take about 12 s; if Wikidata
  does not answer within 30 s a warning is shown.
- The retro filter, weather, air quality, flags, slider, type filters and preview were
  tested on web;
  they still need checking on the simulator and a physical iPhone.
- On web, the retro filter downloads CanvasKit (about 8 MB) the first time it is used.
- Cities saved before flags were added have no country code and show no flag until
  they are saved again.
- Wikimedia rate-limits very frequent requests (HTTP 429); the app shows a warning.
- Location is a one-off reading, with no background tracking.

## Evidence

- [Screenshots of screens and tests](docs/entrega/capturas/).
- [Cover and retro design screenshots](docs/portada/); `portada.html` generates the cover.
