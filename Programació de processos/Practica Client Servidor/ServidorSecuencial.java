import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;

/** Servidor secuencial: atiende a los clientes de uno en uno. */
public class ServidorSecuencial {

    public static void main(String[] args) {
        int puerto = args.length > 0 ? Integer.parseInt(args[0]) : Protocolo.PUERTO;

        HighScores hs = new HighScores();

        try (ServerSocket servidor = new ServerSocket(puerto)) {
            System.out.println("Servidor SECUENCIAL escuchando en el puerto " + puerto);

            while (true) {
                System.out.println("Esperando cliente...");
                // accept() bloquea hasta que hay un cliente en la cola
                try (Socket cliente = servidor.accept()) {
                    String ip = cliente.getInetAddress().getHostAddress();
                    System.out.println("Cliente conectado: " + ip);

                    BufferedReader in = new BufferedReader(
                            new InputStreamReader(cliente.getInputStream()));
                    PrintWriter out = new PrintWriter(cliente.getOutputStream(), true);

                    // Ocupado aquí hasta que este cliente termine
                    Protocolo.atenderCliente(in, out, ip, hs);

                    System.out.println("Cliente desconectado: " + ip + "\n");
                } catch (IOException e) {
                    System.out.println("Error con un cliente: " + e.getMessage());
                }
            }
        } catch (IOException e) {
            System.out.println("No se pudo abrir el puerto " + puerto + ": " + e.getMessage());
        }
    }
}
