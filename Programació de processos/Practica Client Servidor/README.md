# Práctica cliente y servidores TCP (Java)

Basada en el capítulo 29: servidor de puntuaciones (`ServerSocket`, `accept()`, `BufferedReader`/`PrintWriter`, un hilo por cliente).

| Archivo | Qué hace |
|---|---|
| `Cliente.java` | Se conecta a `host puerto`, envía lo que escribes y muestra la respuesta. Controla servidor caído / host desconocido. |
| `ClienteGUI.java` | Cliente con ventana (Swing): campos servidor/puerto, botón Conectar, nombre+puntos, botón get. Necesita también `Cliente.java` y `Protocolo.java`. |
| `ServidorSecuencial.java` | Atiende a los clientes **de uno en uno**. |
| `ServidorMultihilo.java` | Un **hilo por cliente**: varios a la vez. |
| `Protocolo.java` | Lógica común (`get`, `score`, `bye`). |
| `HighScores.java`, `ScoreInfo.java` | Lista de las 10 mejores puntuaciones, guardada en `scores.txt`. `synchronized` para los hilos. |

Explicación detallada de clases, llamadas y pruebas: [Memoria.pdf](Documentation/Memoria.pdf).

## Protocolo (una línea por mensaje)

| Cliente envía | Servidor responde |
|---|---|
| `get` | `HIGH$$ nombre1 & puntos1 & ... nombreN & puntosN &` |
| `score nombre & puntos &` | `OK` (o `ERROR: ...` si el formato es incorrecto) |
| `bye` | `Adiós` y cierra la conexión |

El libro no responde a `score`; aquí sí, para que el cliente reciba siempre una línea por mensaje.

## Compilar

```bash
javac *.java
```

## Probar en local (3 terminales)

```bash
java ServidorSecuencial        # o: java ServidorMultihilo   (puerto 1234 por defecto)
java Cliente                   # terminal 2 (localhost 1234)
java Cliente                   # terminal 3
```

Ejemplo en un cliente: `score Aleix & 120 &`, luego `get`, luego `bye`.

- **Secuencial**: el segundo cliente conecta pero no recibe respuesta hasta que el primero escribe `bye`.
- **Multihilo**: los dos responden a la vez y comparten la misma lista.

## Cliente gráfico

```bash
java ClienteGUI                    # localhost 1234
java ClienteGUI 192.168.1.23 1234  # otro ordenador
```

Los campos de servidor y puerto también se pueden cambiar en la ventana antes de pulsar Conectar.
La red va en un hilo aparte para que la ventana no se congele cuando el servidor secuencial tarda en responder.

## Probar con un compañero

1. Quien ejecuta el servidor mira su IP: `ipconfig getifaddr en0` (macOS, Wi-Fi).
2. El compañero ejecuta: `java Cliente <IP-del-servidor> 1234`
3. Misma red, y permitir conexiones entrantes de Java en el firewall de macOS si lo pide.

`scores.txt` se crea en la carpeta desde la que arrancas el servidor.
