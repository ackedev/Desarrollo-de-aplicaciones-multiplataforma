import javax.swing.*;
import java.awt.*;
import java.awt.event.WindowAdapter;
import java.awt.event.WindowEvent;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ConnectException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.UnknownHostException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Cliente con ventana (Swing). Uso: java ClienteGUI [host] [puerto]
 * La red va en un hilo aparte para no congelar la ventana (EDT);
 * la interfaz se actualiza con SwingUtilities.invokeLater.
 */
public class ClienteGUI extends JFrame {

    private final JTextField tfHost;
    private final JTextField tfPuerto;
    private final JButton btConectar = new JButton("Conectar");
    private final JTextArea taLog = new JTextArea();
    private final JTextField tfNombre = new JTextField(10);
    private final JTextField tfPuntos = new JTextField(5);
    private final JButton btScore = new JButton("Enviar score");
    private final JButton btGet = new JButton("Ver puntuaciones (get)");
    private final JLabel lbEstado = new JLabel("Desconectado");

    private volatile Socket socket;
    private volatile BufferedReader in;
    private volatile PrintWriter out;

    // Un solo hilo de red: las peticiones salen en orden
    private final ExecutorService red = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "red");
        t.setDaemon(true);
        return t;
    });

    public ClienteGUI(String host, String puerto) {
        super("Cliente de puntuaciones");
        tfHost = new JTextField(host, 12);
        tfPuerto = new JTextField(puerto, 5);

        // Arriba: conexión
        JPanel arriba = new JPanel(new FlowLayout(FlowLayout.LEFT));
        arriba.add(new JLabel("Servidor:"));
        arriba.add(tfHost);
        arriba.add(new JLabel("Puerto:"));
        arriba.add(tfPuerto);
        arriba.add(btConectar);

        // Centro: registro de mensajes
        taLog.setEditable(false);
        taLog.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 13));

        // Abajo
        JPanel acciones = new JPanel(new FlowLayout(FlowLayout.LEFT));
        acciones.add(new JLabel("Nombre:"));
        acciones.add(tfNombre);
        acciones.add(new JLabel("Puntos:"));
        acciones.add(tfPuntos);
        acciones.add(btScore);
        acciones.add(btGet);
        JPanel abajo = new JPanel(new BorderLayout());
        abajo.add(acciones, BorderLayout.CENTER);
        abajo.add(lbEstado, BorderLayout.SOUTH);

        add(arriba, BorderLayout.NORTH);
        add(new JScrollPane(taLog), BorderLayout.CENTER);
        add(abajo, BorderLayout.SOUTH);

        // Eventos
        btConectar.addActionListener(e -> {
            if (socket == null) conectar(); else desconectar();
        });
        btGet.addActionListener(e -> enviar("get"));
        btScore.addActionListener(e -> enviarScore());
        tfPuntos.addActionListener(e -> enviarScore());   // Enter en el campo puntos

        addWindowListener(new WindowAdapter() {
            @Override
            public void windowClosing(WindowEvent e) {
                try {
                    if (out != null) out.println("bye");
                    if (socket != null) socket.close();
                } catch (IOException ex) {
                    // al cerrar da igual
                }
                System.exit(0);
            }
        });

        setConectado(false);
        setSize(760, 420);
        setLocationRelativeTo(null);
        setDefaultCloseOperation(DO_NOTHING_ON_CLOSE);
    }

    // ---------- Conexión ----------

    private void conectar() {
        String host = tfHost.getText().trim();
        int puerto;
        try {
            puerto = Integer.parseInt(tfPuerto.getText().trim());
        } catch (NumberFormatException e) {
            log("Puerto no válido.");
            return;
        }
        btConectar.setEnabled(false);
        lbEstado.setText("Conectando a " + host + ":" + puerto + "...");

        red.submit(() -> {
            try {
                Socket s = new Socket();
                s.connect(new InetSocketAddress(host, puerto), 3000);   // máx. 3 s
                in = new BufferedReader(new InputStreamReader(s.getInputStream()));
                out = new PrintWriter(s.getOutputStream(), true);
                socket = s;
                SwingUtilities.invokeLater(() -> {
                    log("Conectado a " + host + ":" + puerto);
                    setConectado(true);
                });
            } catch (UnknownHostException e) {
                fallo("No se encuentra el servidor '" + host + "'.");
            } catch (ConnectException e) {
                fallo("Servidor no disponible en " + host + ":" + puerto + " (¿arrancado? ¿firewall?).");
            } catch (IOException e) {
                fallo("No se pudo conectar: " + e.getMessage());
            }
        });
    }

    private void desconectar() {
        btConectar.setEnabled(false);
        red.submit(() -> {
            try {
                out.println("bye");
                in.readLine();          // "Adiós"
            } catch (IOException e) {
                // si falla, cerramos igualmente
            }
            cerrarSocket();
            SwingUtilities.invokeLater(() -> {
                log("Desconectado.");
                setConectado(false);
            });
        });
    }

    private void cerrarSocket() {
        try {
            if (socket != null) socket.close();
        } catch (IOException e) {
            // nada que hacer
        }
        socket = null;
        in = null;
        out = null;
    }

    // ---------- Mensajes ----------

    private void enviarScore() {
        String nombre = tfNombre.getText().trim();
        String puntos = tfPuntos.getText().trim();
        if (nombre.isEmpty() || nombre.contains("&")) {
            log("Escribe un nombre (sin el carácter '&').");
            return;
        }
        try {
            Integer.parseInt(puntos);
        } catch (NumberFormatException e) {
            log("Los puntos deben ser un número entero.");
            return;
        }
        enviar("score " + nombre + " & " + puntos + " &");
        tfPuntos.setText("");
    }

    /** Envía una línea y espera la respuesta en el hilo de red. */
    private void enviar(String mensaje) {
        if (socket == null) {
            log("No estás conectado.");
            return;
        }
        log("> " + mensaje);
        SwingUtilities.invokeLater(() -> lbEstado.setText("Esperando respuesta del servidor..."));

        red.submit(() -> {
            try {
                out.println(mensaje);
                String respuesta = in.readLine();   // bloquea hasta que responda
                if (respuesta == null) {
                    cerrarSocket();
                    SwingUtilities.invokeLater(() -> {
                        log("El servidor cerró la conexión.");
                        setConectado(false);
                    });
                    return;
                }
                SwingUtilities.invokeLater(() -> {
                    log(Cliente.formatear(respuesta));
                    lbEstado.setText("Conectado");
                });
            } catch (IOException e) {
                cerrarSocket();
                SwingUtilities.invokeLater(() -> {
                    log("Error de comunicación: " + e.getMessage());
                    setConectado(false);
                });
            }
        });
    }

    // ---------- Utilidades de interfaz (solo desde el EDT) ----------

    private void fallo(String mensaje) {
        SwingUtilities.invokeLater(() -> {
            log(mensaje);
            setConectado(false);
        });
    }

    private void setConectado(boolean conectado) {
        btConectar.setText(conectado ? "Desconectar" : "Conectar");
        btConectar.setEnabled(true);
        tfHost.setEnabled(!conectado);
        tfPuerto.setEnabled(!conectado);
        btGet.setEnabled(conectado);
        btScore.setEnabled(conectado);
        tfNombre.setEnabled(conectado);
        tfPuntos.setEnabled(conectado);
        lbEstado.setText(conectado ? "Conectado" : "Desconectado");
    }

    private void log(String texto) {
        taLog.append(texto + "\n");
        taLog.setCaretPosition(taLog.getDocument().getLength());
    }

    public static void main(String[] args) {
        String host = args.length > 0 ? args[0] : "localhost";
        String puerto = args.length > 1 ? args[1] : String.valueOf(Protocolo.PUERTO);
        SwingUtilities.invokeLater(() -> new ClienteGUI(host, puerto).setVisible(true));
    }
}
