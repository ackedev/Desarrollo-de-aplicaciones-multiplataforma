# Práctica: almacén de enteros (productores y consumidores)

Igual que el almacén limitado, pero guarda **números enteros** en lugar de caracteres.

Reglas:
- Un productor no puede poner un número si el almacén está lleno: debe esperar.
- Un consumidor no puede sacar un número si el almacén está vacío: debe esperar.
- Ningún número se pierde ni se consume dos veces.
- Al final se muestra cuántos números produjo y cuántos consumió cada hilo.

Ya están hechos: `Main`, `Almacen` (interfaz), `Visor`.
Hay que completar: `AlmacenLimitado` (`poner`, `sacar`), y el `run()` de `Productor` y de `Consumidor`.

Compilar y ejecutar desde `practica_examen`:

```bash
javac -d out almacen_enteros/*.java
java -cp out almacen_enteros.Main
```
