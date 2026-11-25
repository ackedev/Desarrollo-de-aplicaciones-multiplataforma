import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;

/** Servidor multihilo: un hilo por cliente. */
public class ServidorMultihilo {

    public static void main(String[] args) {
        int puerto = args.length > 0 ? Integer.parseInt(args[0]) : Protocolo.PUERTO;

        HighScores hs = new HighScores();   // compartido por todos los hilos

        try (ServerSocket servidor = new ServerSocket(puerto)) {
            System.out.println("Servidor MULTIHILO escuchando en el puerto " + puerto);

            while (true) {
                Socket cliente = servidor.accept();
                // el main vuelve enseguida a accept()
                new ManejadorCliente(cliente, hs).start();
            }
        } catch (IOException e) {
            System.out.println("No se pudo abrir el puerto " + puerto + ": " + e.getMessage());
        }
    }

    /** Hilo que atiende a un único cliente. */
    static class ManejadorCliente extends Thread {
        private final Socket cliente;
        private final HighScores hs;

        ManejadorCliente(Socket cliente, HighScores hs) {
            this.cliente = cliente;
            this.hs = hs;
        }

        @Override
        public void run() {
            String ip = cliente.getInetAddress().getHostAddress() + ":" + cliente.getPort();
            System.out.println("Cliente conectado: " + ip + " (hilo " + getName() + ")");

            // try-with-resources cierra el socket al terminar
            try (Socket s = cliente) {
                BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream()));
                PrintWriter out = new PrintWriter(s.getOutputStream(), true);
                Protocolo.atenderCliente(in, out, ip, hs);
            } catch (IOException e) {
                System.out.println("Error con " + ip + ": " + e.getMessage());
            }
            System.out.println("Cliente desconectado: " + ip);
        }
    }
}
