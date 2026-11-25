# MyPlaces

🌐 English · [Español](README.es.md)

Assignment 2 of *Multimedia and Mobile Device Programming*. A React Native app
built with Expo SDK 58 and JavaScript to save places and cities.

## Install and run

Requirements: Node.js compatible with Expo SDK 58, and pnpm. It was developed with
Node.js 24 and pnpm 12.18.0. The iOS simulator needs Xcode.

From the project folder:

```bash
pnpm install
pnpm run web
```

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
- `app/detall/[id].jsx`: detail, Wikipedia summary and delete.
- `app/_layout.jsx`: navigation and shared elements.
- `components/`: reusable cards, bottom navigation and connection status.
- `context/PlacesContext.jsx`: shared place list and network state via NetInfo.
- `storage/placesStorage.js`: reading and writing with AsyncStorage.
- `services/`: API requests.

Places are restored when the app opens. They can be added, deleted and saved from
Discover without duplicating their identifier. Cities appear in their own section with
the current temperature. Wikipedia summaries are saved as the description.

## APIs used

All requests use `fetch` over HTTPS and need no API key:

- [Wikipedia GeoSearch](https://www.mediawiki.org/wiki/API:Geosearch) and
  [TextExtracts](https://www.mediawiki.org/wiki/Extension:TextExtracts): nearby
  articles and summaries. It looks up 30 candidates within 2 km and shows up to 10 places.
- [Wikidata](https://www.mediawiki.org/wiki/Wikibase/API): article classification, to
  keep visitable place types and their immediate subtypes.
- [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api): city search.
- [Open-Meteo Forecast](https://open-meteo.com/en/docs): current temperature.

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
- Location is a one-off reading, with no background tracking.

## Evidence

- [Report (PDF, in Spanish)](output/pdf/MyPlaces_Memoria.pdf).
- [Screenshots of screens and tests](docs/entrega/capturas/).
