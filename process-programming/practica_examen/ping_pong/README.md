# Práctica: ping-pong por turnos

Dos jugadores (hilos) comparten una mesa. Deben alternarse estrictamente: primero golpea el jugador 1, luego el 2, y así.

Reglas:
- Un jugador no puede golpear si no es su turno: debe esperar.
- Al golpear, se pasa el turno al otro jugador y se avisa.
- Cada jugador golpea 5 veces. Al final se muestra cuántas veces golpeó cada uno.

Ya están hechos: `Main`, `Mesa` (interfaz), `Visor`, `Jugador` (constructor y `getTotal()`).
Completado: `MesaLimitada` (`golpear`, con `while` + `wait`/`notifyAll`) y el `run()` de `Jugador`.

Compilar y ejecutar desde `practica_examen`:

```bash
javac -d out ping_pong/*.java
java -cp out ping_pong.Main
```
