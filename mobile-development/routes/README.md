# routes

Exercises done in class to review concepts and practise simple things.

A small React Native + Expo Router app to practise the **list → detail → back** flow. There is no server or database:
the places are stored in an array.

## Run

From this folder (Node.js 22.13+ or 24, Expo SDK 58):

```bash
npm install
npm start
```

Scan the QR code with Expo Go, or use `npm run web` to try it in the browser.

## How it works

```text
src/
  app/
    _layout.jsx       Navigation (Stack)
    index.jsx         Home: list of places
    detall/[id].jsx   Detail of one place
  data/
    llocs.js          Array with the places
```

1. **Routes come from files.** Expo Router turns every file in `src/app/` into a route. The brackets in `[id].jsx`
   mean that part of the path changes, so one file serves every place (`/detall/1`, `/detall/2`...).
2. **`_layout.jsx`** declares a `Stack`: the detail opens on top of the list and going back removes it.
3. **The list** (`index.jsx`) draws one card per place with `FlatList`. Each card has a `Link` that opens the detail
   with the place `id`:

   ```jsx
   <Link href={{ pathname: '/detall/[id]', params: { id: lugar.id } }}>
   ```

4. **The detail** (`[id].jsx`) reads the `id` with `useLocalSearchParams()` and looks the place up with `find()`.
   If it does not exist, it shows "not found".
5. **Back button:** `router.back()` goes back; if there is no history it falls back to `router.replace('/')`.

## Try it

- Add a fourth place to `src/data/llocs.js` (with a new `id`): its card and detail work without creating a new screen.
- Open `/detall/999` in the browser and check the "not found" message.
