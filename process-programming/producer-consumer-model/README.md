# producer-consumer-model

Exercises done in class to review concepts and practise simple things.

Producer/consumer model with threads: `Producer`, `Consumer` and a shared `Resource` live in `Model/`, with
`Presenter/` and an empty `View/` for now. `Main.java` starts the model with `new Model().execute()`.
The classes are in the package `producerconsumer`.

Compile and run from the `process-programming` folder:

```bash
javac -d out producer-consumer-model/Main.java producer-consumer-model/Model/*.java producer-consumer-model/Presenter/*.java
java -cp out producerconsumer.Main
```
