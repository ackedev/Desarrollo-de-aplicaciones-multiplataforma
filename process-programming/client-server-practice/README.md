# TCP client and servers in Java

Based on chapter 29 of the course textbook: a high-score server (`ServerSocket`, `accept()`,
`BufferedReader`/`PrintWriter`, one thread per client). Spanish names are kept in the code (`Cliente`, `Servidor...`).

| File | What it does |
| --- | --- |
| `Cliente.java` | Console client. Connects to `host port`, sends what you type and prints the reply. Handles an unreachable server or unknown host. |
| `ClienteGUI.java` | Swing client: server/port fields, Connect button, name + points, get button. Needs `Cliente.java` and `Protocolo.java` too. |
| `ServidorSecuencial.java` | **Sequential** server: serves one client at a time. |
| `ServidorMultihilo.java` | **Multithreaded** server: one thread per client. |
| `Protocolo.java` | Logic shared by both servers (`get`, `score`, `bye`). |
| `HighScores.java`, `ScoreInfo.java` | Top-10 score list saved in `scores.txt`; `synchronized` for the threads. |

A detailed explanation of the classes, calls and tests is in [Documentation/Memoria.pdf](Documentation/Memoria.pdf) (in Spanish).

## Protocol (one line per message)

| Client sends | Server replies |
| --- | --- |
| `get` | `HIGH$$ name1 & points1 & ... nameN & pointsN &` |
| `score name & points &` | `OK` (or `ERROR: ...` if the format is wrong) |
| `bye` | `Adiós` and closes the connection |

The book does not reply to `score`; here it does, so the client always receives one line per message.

## Build

```bash
javac *.java
```

## Try it locally (3 terminals)

```bash
java ServidorSecuencial        # or: java ServidorMultihilo   (default port 1234)
java Cliente                   # terminal 2 (localhost 1234)
java Cliente                   # terminal 3
```

Example in a client: `score Aleix & 120 &`, then `get`, then `bye`.

- **Sequential**: the second client connects but gets no reply until the first one types `bye`.
- **Multithreaded**: both reply at the same time and share the same list.

## Graphical client

```bash
java ClienteGUI                    # localhost 1234
java ClienteGUI 192.168.1.23 1234  # another computer
```

![GUI client connected to the multithreaded server after pressing "Ver puntuaciones (get)"](img/cliente-gui.jpg)

The server and port can also be changed in the window before pressing Connect (`Conectar`). Networking runs on its own
thread so the window does not freeze while a sequential server is busy.

## Try it with a classmate

1. The one running the server finds their IP: `ipconfig getifaddr en0` (macOS, Wi-Fi).
2. The classmate runs: `java Cliente <server-IP> 1234`
3. Same network, and allow incoming connections for Java in the macOS firewall if asked.

`scores.txt` is created in the folder you start the server from. If both servers run at once, give them different ports
and different folders, because each one keeps its own list in memory and writes the same file.
