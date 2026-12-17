# fire-java

Real-time fire animation in Java Swing. [Leer en español](README.es.md)

![Fire in red](img/fire-default.png)
![Fire in blue](img/fire-blue.png)

## Features

- **Color:** `Red` is the original palette. `Blue`, `Green`, `Purple` and `White` use their own palettes.
- **Hot points (0–100 %):** percentage of bottom cells that spawn heat. More hot points, bigger fire.
- **Cold points (0–100 %):** percentage of bottom cells that cool the fire in that column.
- **Cooling (0–10):** each cell loses a random amount of heat between 0 and this value as the flames rise. Higher values give shorter flames.
- **Start / Stop:** pauses the simulation. The button with the blue border shows the current state. Stop keeps the last frame on screen.

## How it works

The project follows the **Model–View–Presenter** pattern, with one interface per layer (`IModel`, `IView`, `IPresenter`):

- **Model** (`src/model`): the simulation.
  - `Fire` stores a grid of temperatures (320×200). Each step it places heat and cold on the bottom row, then moves heat upwards by averaging each cell with its neighbours and subtracting a random cooling value.
  - `Palette` converts a temperature (0–255) into a color by interpolating between color stops.
  - `Render` converts the temperature grid into a `BufferedImage`.
  - `Model` runs the simulation in its own thread (`Model-Fire`), about 30 steps per second.
- **View** (`src/view`): the window, built with **Java Swing** (`JFrame`, `JPanel`, `JSlider`, `JComboBox`, `JButton`). `Viewer` extends the **AWT `Canvas`** and draws each frame into a back buffer first to avoid flicker. The view redraws in its own thread (`View-Fire`).
- **Presenter** (`src/presenter`): receives the UI events, passes them to the Model, and gives the Model's image to the View. It does not use any Swing class.
- **Main** (`src/Main.java`): creates Model, View and Presenter and starts everything on the Swing thread.

### Libraries

No external libraries. Only the Java standard library:

- `javax.swing` and `java.awt`: interface and drawing.
- `java.awt.image.BufferedImage`: the pixel buffer.
- `java.util.Random`: random sparks and cooling.

## Build and run

Requires a JDK. From this folder:

```bash
javac -d out src/Main.java src/model/*.java src/presenter/*.java src/view/*.java
java -cp out Main
```
