# Data access

Activities for the *Data access* subject: reading and writing data in files.

| Folder | What it is |
| --- | --- |
| [`activity-1`](activity-1/) | Movie project: reads a TXT file and exports/imports XML. |
| [`activity-2-movie-tracking`](activity-2-movie-tracking/) | Movie tracking: console CRUD over an XML file with JDOM2. |
| [`activity-3-json-jackson`](activity-3-json-jackson/) | Migrates that XML to JSON and does the CRUD with Jackson. Documented in English and Spanish. |

The JDOM2 JAR is in [`../libraries`](../libraries/). The programs use relative paths such as
`activity-3-json-jackson/data/...`, so run them from this folder (see each activity's notes).

Java class names (`Pelicula`, `Main`...) and the data file names (`peliculas.xml`, `peliculas.json`, `peliculas.txt`)
keep their original Spanish names.
