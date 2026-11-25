# routes

🌐 English · [Español](README.es.md)

A small React Native + Expo Router example to practise the **list → detail → back** flow. It uses no server, database or
requests: the places are stored in an array. Built with Expo SDK 58.

## Run

Needs Node.js 22.13 or later within version 22, or a compatible LTS such as Node 24. From this folder:

```bash
npm install
npm start
```

Scan the QR code with an Expo Go build compatible with SDK 58 (phone and computer on the same network), or use
`npm run web` to try it in the browser.

## Structure

```text
src/
  app/
    _layout.jsx       Navigation (Stack)
    index.jsx         Home: list of places
    detall/[id].jsx   Detail of one place
  data/
    llocs.js          Array with the places
```

Expo Router builds the routes from the files in `src/app/`. The brackets in `[id].jsx` mean that part of the path
changes, so one file serves every place (`/detall/1`, `/detall/2`...).

## Key ideas

- `Stack` (in `_layout.jsx`) works like a stack: the detail opens on top of the list and going back removes it.
- `Link` with `pathname` and `params` opens a dynamic route; `FlatList` draws one card per place.
- `useLocalSearchParams()` reads the `id`, and `find()` looks the place up. A missing place shows "not found".
- `router.back()` goes back; `router.canGoBack()` checks the history and `router.replace('/')` falls back to home.
- The header title is set with `Stack.Screen options`, computed from the place data.

The full step-by-step tutorial (in Spanish) is in [README.es.md](README.es.md).

## Check the code

```bash
npm run lint
npm run typecheck
```

The screens are plain JavaScript; TypeScript is only used to check `.js`/`.jsx` files (`checkJs`).
