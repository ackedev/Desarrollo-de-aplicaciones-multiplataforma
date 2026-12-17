# fire-java

Animación de fuego en tiempo real en Java Swing. [Read in English](README.md)

![Fuego en rojo](img/fire-default.png)
![Fuego en azul](img/fire-blue.png)

## Funcionalidades

- **Color:** `Red` es la paleta original. `Blue`, `Green`, `Purple` y `White` usan paletas propias.
- **Hot points (0–100 %):** porcentaje de celdas de la base que generan calor. Más hot points, más fuego.
- **Cold points (0–100 %):** porcentaje de celdas de la base que enfrían el fuego en su columna.
- **Enfriamiento (0–10):** cada celda pierde una cantidad aleatoria de calor entre 0 y este valor al subir. Valores altos dan llamas más cortas.
- **Start / Stop:** pausa la simulación. El botón con borde azul indica el estado actual. Stop deja el último fotograma en pantalla.

## Cómo funciona

El proyecto sigue el patrón **Model–View–Presenter**, con una interfaz por capa (`IModel`, `IView`, `IPresenter`):

- **Model** (`src/model`): la simulación.
  - `Fire` guarda una matriz de temperaturas (320×200). En cada paso genera calor y frío en la fila de abajo y luego sube el calor promediando cada celda con sus vecinas y restando un valor de enfriamiento aleatorio.
  - `Palette` convierte una temperatura (0–255) en un color interpolando entre puntos de color.
  - `Render` convierte la matriz de temperaturas en un `BufferedImage`.
  - `Model` ejecuta la simulación en su propio hilo (`Model-Fire`), unas 30 veces por segundo.
- **View** (`src/view`): la ventana, hecha con **Java Swing** (`JFrame`, `JPanel`, `JSlider`, `JComboBox`, `JButton`). `Viewer` extiende el **`Canvas` de AWT** y dibuja cada fotograma primero en un buffer auxiliar para evitar parpadeo. La vista se redibuja en su propio hilo (`View-Fire`).
- **Presenter** (`src/presenter`): recibe los eventos de la interfaz, se los pasa al Model y entrega la imagen del Model a la View. No usa ninguna clase de Swing.
- **Main** (`src/Main.java`): crea Model, View y Presenter y arranca todo en el hilo de Swing.

### Librerías

No usa librerías externas. Solo la biblioteca estándar de Java:

- `javax.swing` y `java.awt`: interfaz y dibujo.
- `java.awt.image.BufferedImage`: el buffer de píxeles.
- `java.util.Random`: chispas y enfriamiento aleatorios.

## Compilar y ejecutar

Requiere un JDK. Desde esta carpeta:

```bash
javac -d out src/Main.java src/model/*.java src/presenter/*.java src/view/*.java
java -cp out Main
```
