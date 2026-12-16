# fire-java

Animación de fuego en Java Swing, hecha con Model–View–Presenter (`src/model`, `src/presenter`, `src/view`).
El modelo contiene la lógica del fuego (`Fire`, `Palette`, `Render`, `ColorTargetDTO`) y la vista lo dibuja.

![Fuego en rojo](img/fire-default.png)
![Fuego en azul](img/fire-blue.png)

## Controles

- **Color:** paleta del fuego (`Red` es la original; `Blue`, `Green`, `Purple` y `White` usan una paleta propia).
- **Hot points (0–100 %):** porcentaje de chispas en la base. Más chispas, más fuego.
- **Cold points (0–100 %):** porcentaje de puntos fríos en la base. Apagan el fuego en esas columnas.
- **Enfriamiento (0–10):** al subir el fuego, a cada celda se le resta un valor aleatorio entre 0 y este número. Más enfriamiento, llamas más bajas.
- **Start / Stop:** el botón con borde azul es el estado actual. Stop deja el humo en pantalla.

## Estructura

Entry point: `src/Main.java`, que crea `Model`, `View` y `Presenter` y llama a `presenter.start()`.

## Compilar y ejecutar

Desde esta carpeta:

```bash
javac -d out src/Main.java src/model/*.java src/presenter/*.java src/view/*.java
java -cp out Main
```
