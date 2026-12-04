# Práctica: garaje con plazas limitadas (coches y garaje)

Un garaje tiene un número fijo de plazas. Varios coches (hilos) entran y salen.

Reglas:
- Un coche no puede entrar si el garaje está lleno: debe esperar.
- Un coche no puede salir si el garaje está vacío: debe esperar.
- Ningún coche entra o sale a la vez que otro cambie el número de plazas ocupadas (no se pierde ninguna cuenta).
- Cuando el garaje llegue al 80 % de ocupación, se muestra un aviso (una sola vez por cada vez que se alcance).
- Al final se muestra cuántas veces entró y salió cada coche.

Ya están hechos: `Main`, `Garaje` (interfaz), `Visor`, `Coche` (con su constructor y `getTotal()`).
Hay que completar: `GarajeLimitado` (el método de entrada y el de salida) y el `run()` de `Coche`.

Compilar y ejecutar desde `practica_examen`:

```bash
javac -d out garaje/*.java
java -cp out garaje.Main
```
