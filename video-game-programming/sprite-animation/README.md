# sprite-animation

Programa en Java (Swing, sin librerías externas) que anima spritesheets con arquitectura **MVP**.
Eliges un sprite entre 3, cuántas copias quieres (1–50) y los FPS; Start y Stop controlan la animación.

## Ejecutar

Desde esta carpeta (las rutas de `resources/` son relativas):

```bash
javac -d out Main.java src/model/*.java src/presenter/*.java src/view/*.java
java -cp out Main
```

## Wireframe

```
┌──────────────────────────────────────────────────────────────┐
│ Sprite: [Perro ▾]   Copias: [ 5 ]  FPS: [ 10 ]  [Start][Stop]│  ← controles
├──────────────────────────────────────────────────────────────┤
│                                                              │
│      ●            ●                                          │
│                              ●        ●                      │
│   ●                                                          │
│                                                              │  ← panel 600x400
│                       (copias en posición aleatoria,         │    (SpritePanel)
│                        cada una en un frame distinto)        │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Arquitectura

```
Main ──crea──► Model, View, Presenter
View  ──avisa──► Presenter ──actualiza──► Model
View  ◄──pide datos── Presenter ◄──datos── Model
```

| Capa | Clases | Responsabilidad | No sabe de |
|---|---|---|---|
| Model | `Model`, `SpriteSheet`, `SpriteInstance`, `SpriteDTO` | Cargar y recortar hojas, guardar copias, avanzar frames, FPS | Swing |
| View | `View` (+ `SpritePanel`) | Controles y dibujo | Frames, hojas, lógica |
| Presenter | `Presenter` | Conectar ambos y llevar el hilo de la animación | Dibujar |

La View y el Presenter se conocen solo por interfaces (`IView`, `IPresenter`), y el Presenter conoce al Model por `IModel`.

## Cómo está hecho (pasos para repetirlo)

1. **Esqueleto MVP.** Tres interfaces (`IModel`, `IView`, `IPresenter`), sus clases y un `Main` que los crea y llama a `presenter.start()`. Paquetes `src.model|view|presenter`, igual que `fire-java`.
2. **`SpriteSheet`: recortar la hoja** (la fórmula de la pizarra). Con `n` = nº de frame:
   - `col = n % cols`, `fila = n / cols`
   - `x = col * anchoFrame`, `y = fila * altoFrame`
   - Si la animación no empieza en la primera fila: `fila = filaInicial + n / cols`
   - `anchoFrame = anchoImagen / cols` (400 px / 4 columnas = 100 px)

   Se recortan todos los frames una vez al cargar con `getSubimage`. Así es genérica: solo necesita columnas, filas y nº de frames reales (una hoja puede tener celdas vacías al final; la de la pizarra tiene 12 celdas y 10 frames).
3. **`SpriteInstance`: una copia.** Guarda su hoja, `x`, `y` y `frame`. `update()` hace `frame = (frame + 1) % totalFrames`; el `%` hace que tras el último vuelva al primero.
4. **`Model`.** Lista de hojas (tabla en `start()`) y lista de copias. `setSelection(sprite, n)` borra las copias y crea `n` del sprite elegido con posición y frame inicial **aleatorios** (frame distinto = desfasadas).
5. **`SpriteDTO`.** Lo que viaja Model → Presenter → View: imagen + posición. La View no recibe `SpriteInstance`, así no puede tocar el Model.
6. **`View`.** `JFrame` con `JComboBox`, dos `JSpinner`, dos `JButton` y un `JPanel` propio que pinta en `paintComponent`. Cada control llama a un método del Presenter.
7. **Hilo de animación en el `Presenter`.** El bucle es *actualizar → pintar → dormir*:
   ```java
   while (!Thread.currentThread().isInterrupted()) {
       model.update();
       view.repaint();
       Thread.sleep(1000 / model.getFps());
   }
   ```
   - **FPS → ms:** a 10 FPS duerme 100 ms; a 60, unos 16 ms. Se lee en cada vuelta, por eso cambiar los FPS funciona en directo.
   - **Stop** = `interrupt()`. Despierta el `sleep`, salta `InterruptedException` y el bucle termina.
   - El hilo es *daemon*, para que no bloquee el cierre de la ventana.
8. **Sincronización.** Los botones corren en el hilo de Swing y la animación en otro, y ambos tocan el Model. Por eso los métodos del Model son `synchronized`. Sin eso podrías leer la lista justo mientras se vacía.

## Decisiones y por qué

- **`Thread.sleep` en vez de `javax.swing.Timer`:** lo pide el enunciado y se parece al ejemplo del profesor. Coste: hay que cuidar la concurrencia (punto 8). `Timer` lo evitaría.
- **`x`, `y` en `SpriteInstance`:** el siguiente paso es el movimiento. Solo habrá que añadir velocidad y mover `x`, `y` dentro de `SpriteInstance.update()`.
- **Sprites:** están en `resources/sprites/`. Para usar otros, copia el PNG ahí y añade una línea en `Model.start()` con columnas, filas, fila inicial, frames reales y escala.
  - Pájaro (`spritesheet.png`): hoja propia, 8 frames en una fila, escala 0.1 porque cada frame mide 1258 px.
  - Perro (`dog_medium.png`): [OpenGameArt](https://opengameart.org/content/dog-3), autor rmazanek, CC0. La hoja tiene 6 animaciones y usamos solo la fila 1 (Walk), por eso existe `startRow`.
  - Tortuga (`turtle_walk.png`): [OpenGameArt](https://opengameart.org/content/pixel-turtle), autor alizard, CC0. Una fila de 6 frames de 66x66 px. La hoja original traía fondo azul opaco (`#028bda`); lo convertí a transparente (24 468 píxeles) con un script puntual.
- **Escala:** al ampliar (pixel art) se usa interpolación "nearest" para que no se vea borroso; al reducir, bilinear.

## Limitaciones conocidas

- `Thread.sleep` no es exacto: los FPS reales son algo menores a los pedidos (el tiempo de `update` + pintar se suma al sleep).
- Las copias pueden solaparse entre sí (no hay detección de colisiones). Nunca se salen del panel, porque la posición aleatoria se calcula restando el tamaño del frame.
- Cambiar sprite o nº de copias regenera todas las posiciones aleatorias.

## Siguiente paso

Movimiento de las copias (automático o guiado). Ver la nota sobre `SpriteInstance`.
