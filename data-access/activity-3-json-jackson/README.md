# Activity 3 - Movie catalogue with Jackson

🌐 English · [Español](README.es.md)

Console Java application following the `EjercicioCRUDJACKSON.docx` brief. It migrates the
Activity 2 XML with JDOM2 and then does all queries and changes on JSON only, using
Jackson. It uses no MVP, no database, no mapping annotations and no other JSON library.

## Run

Requires JDK 17 or later. Tested with Java 26 on macOS.

From the `data-access` folder:

```sh
./activity-3-json-jackson/run.sh
```

Or from this folder:

```sh
./run.sh
```

The script compiles in UTF-8 with the local JARs in `lib/` and runs `Main`. Neither Maven
nor an Internet connection is needed. The path to these libraries is also set in the
`data-access` VS Code settings. To work in the editor, open `activity-3-json-jackson` as a
separate folder: the other activities also have `Main` and `Pelicula` classes.

Manual build and run from this folder:

```sh
mkdir -p out
javac -encoding UTF-8 -Xlint:all -cp 'lib/*' -d out Main.java Pelicula.java Catalogo.java FicherosCatalogo.java
java -cp 'out:lib/*' activity3jsonjackson.Main
```

## Menu

1. Convert XML to JSON.
2. Show all movies.
3. Find a movie by ID.
4. Add a movie.
5. Edit a movie by ID.
6. Delete a movie by ID.
0. Exit.

The JSON ships already migrated. Option 1 repeats the migration and asks for confirmation
if the JSON exists: converting again replaces the JSON changes with the XML catalogue.

## Files and reuse

- `Pelicula.java`: the model from Activities 1/2, adapted to a POJO with an empty
  constructor, setters and the Java property `anio`, as the JSON requires. Jackson's naming
  strategy turns `anio` into the JSON key `año`, with no mapping annotations.
- `Catalogo.java`: holds `List<Pelicula> peliculas`; it is the root object of the JSON.
- `Main.java`: menu and operations. It reuses the number, text and year input methods from
  Activity 2 and its search-by-ID loops. Each operation loads a local catalogue from JSON.
- `FicherosCatalogo.java`: XML reading with JDOM2 (reused from Activity 2) and JSON
  reading/writing with `ObjectMapper`. The temporary-file save pattern also comes from
  Activity 2.
- `data/peliculas.xml`: full copy of the current Activity 2 XML: 45 records, highest
  existing ID 47, with gaps at IDs 3 and 41.
- `data/peliculas.json`: the same records, migrated. A test insert (48), an edit and its
  physical deletion were done; the final catalogue therefore keeps the 45 original movies
  with no test records.
- `lib/README.md`: versions, purpose and origin of every dependency (in Spanish).
- `tests/comprobar.py`: console tests; they work in temporary folders and never touch the
  delivered catalogue.

The TXT reader and the XML CRUD were not copied, because the brief says they are no longer
needed. The earlier activities were not modified.

## Decisions and error handling

- Invalid console input repeats **that same step**. It is commented next to `leerNumero()`.
- Automatic ID = highest **existing** ID + 1; empty catalogue = 1. Gaps are allowed. Unlike
  Activity 2, `ultimoId` is not kept, because this brief uses a different rule. If the
  highest ID is deleted, that number can be assigned again.
- The ID is not the list position: lookups compare `getId()`.
- No XML at start-up: it warns and exits. No JSON: it says to use option 1 and returns to
  the menu.
- Malformed JSON, empty/null fields, invalid integers or duplicate IDs: it reports and does
  not save. It never regenerates automatically from the XML.
- A non-existent ID in a search, edit or delete does not write anything.
- Before saving, the catalogue is validated, an indented temporary file is written with
  Jackson and then it replaces the JSON. If writing or replacing fails, it reports it and
  keeps the previous file. No modified shared catalogue is kept in memory after a failure.
- Designed for one run at a time; it does not synchronise edits from several processes.

## Automated check

```sh
./probar.sh
```

Needs Python 3 (standard library only). It compiles the classes in a temporary folder and
runs 15 tests covering migration, persistent CRUD, the interactive menu, IDs, validation,
missing files, invalid JSON/XML, end of input and a save failure caused by permissions. The
permissions test was checked on macOS.

## Manual walkthrough

1. Option 2: list. Option 3: find ID 1.
2. Option 4: add `Prueba oral`, `Director de prueba`, year `2026`, genre `Prueba`; with the
   shipped data it gets ID 48.
3. Exit and run again; find 48 to show persistence.
4. Option 5: edit 48. Look it up again.
5. Option 6: delete 48. Search for it: it no longer exists and is not in the JSON array.
6. Option 3: find ID 99999 as a handled error. You can also enter option 99 or a
   non-numeric year.
7. To show the migration, use option 1 at the start, knowing it replaces the JSON if
   confirmed. The XML keeps the starting catalogue.

Theory: `AccesoFicheros.pptx`, slides 74-100. The brief chooses POJO and forbids
annotations, even though the slides show other alternatives.

The four classes belong to the `activity3jsonjackson` package, to tell them apart from the
`Main` and `Pelicula` of the earlier activities. The Java attribute is `anio`, with
`getAnio()` and `setAnio()`; Jackson keeps the JSON key `año`.
