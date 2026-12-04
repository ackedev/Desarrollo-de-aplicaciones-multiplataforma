# Práctica: cuenta bancaria compartida

Una cuenta con saldo inicial 0. Varios hilos ingresan y retiran dinero a la vez.

Reglas:
- Un ingreso siempre se puede hacer.
- Una retirada espera si el saldo no alcanza la cantidad pedida.
- El saldo nunca puede quedar negativo.
- Al final se muestra el saldo y cuántas operaciones hizo cada hilo.

Ya están hechos: `Main`, `Cuenta` (interfaz), `Visor`, `Ingresador` y `Retirador` (constructores y `getTotal()`).
Hay que completar: `CuentaBancaria` (`ingresar` y `retirar`) y el `run()` de `Ingresador` y de `Retirador`.

Compilar y ejecutar desde `practica_examen`:

```bash
javac -d out cuenta_bancaria/*.java
java -cp out cuenta_bancaria.Main
```
