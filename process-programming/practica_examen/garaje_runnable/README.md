# Práctica: garaje con Runnable

Mismo garaje que `garaje/`, pero los coches implementan `Runnable` en lugar de extender `Thread`.

Reglas:
- Un coche no puede entrar si el garaje está lleno: debe esperar.
- Un coche no puede salir si el garaje está vacío: debe esperar.
- Tras entrar, el coche espera un tiempo con `Thread.sleep` antes de salir (lo pide el profesor en el examen).
- Al final se muestra cuántas vueltas completó cada coche.

Ya están hechos: `Main`, `Garaje` (interfaz), `Visor`.
Hay que completar: `GarajeLimitado` (`entrar` y `salir`) y el `run()` de `Coche`.

Compilar y ejecutar desde `practica_examen`:

```bash
javac -d out garaje_runnable/*.java
java -cp out garaje_runnable.Main
```
