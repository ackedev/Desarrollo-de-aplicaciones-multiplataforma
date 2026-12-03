# producer-consumer-model

Producer/consumer with threads and a Swing window (MVP). One thread per producer and one per consumer,
sharing a warehouse (`Resource`) with N resource types. Everything is chosen in the control panel:

- number of producers, consumers and resource types
- produce / consume time (min - max ms) and fixed / variable
- resources to produce / consume per thread (unlimited or min - max, then the thread finishes)
- stock control (yes / no), type (`wait/notifyAll` or `sleep`) and stock limit (min / max)
- synchronized (yes / no): without it the table column `OK` shows `NO` when a race condition appears

Threads that cannot act (warehouse full or empty) wait in a queue. The "Producing" and "Consuming" buttons
turn each side on/off while running.

Compile and run from the `process-programming` folder:

```bash
javac -d out producer-consumer-model/Main.java producer-consumer-model/*/*.java
java -cp out producerconsumer.Main
```
