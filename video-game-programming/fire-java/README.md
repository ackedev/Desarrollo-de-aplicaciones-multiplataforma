# fire-java

Java Swing project built with Model–View–Presenter (`src/model`, `src/presenter`, `src/view`).
The model contains the fire logic (`Fire`, `Palette`, `Render`, `ColorTargetDTO`) and the view draws it.

Entry point: `src/Main.java`, which wires `Model`, `View` and `Presenter` together and calls `presenter.start()`.

Compile and run from this folder:

```bash
javac -d out src/Main.java src/model/*.java src/presenter/*.java src/view/*.java
java -cp out Main
```
