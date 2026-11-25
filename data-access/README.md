# Data access

Activities for the *Data access* subject: reading and writing data in files.

| Folder | What it is |
| --- | --- |
| [`activity-1`](activity-1/) | Movie project: reads a TXT file and exports/imports XML. |
| [`Activitat2SeguimientoPeliculas`](Activitat2SeguimientoPeliculas/) | Movie tracking: console CRUD over an XML file with JDOM2. |
| [`Actividad3JsonJackson`](Actividad3JsonJackson/) | Migrates that XML to JSON and does the CRUD with Jackson. Documented in English and Spanish. |

The JDOM2 JAR is in [`../libraries`](../libraries/). The programs use relative paths such as
`Actividad3JsonJackson/Datos/...`, so run them from this folder (see each activity's notes).

The folders `Activitat2SeguimientoPeliculas` and `Actividad3JsonJackson` keep their original names because
they are used as a Java package name and in file paths inside the code.
