import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ConnectException;
import java.net.Socket;
import java.net.UnknownHostException;
import java.util.Scanner;

/** Cliente TCP por consola. Uso: java Cliente [host] [puerto] */
public class Cliente {

    public static void main(String[] args) {
        String host = args.length > 0 ? args[0] : "localhost";
        int puerto = args.length > 1 ? Integer.parseInt(args[1]) : Protocolo.PUERTO;

        try (Socket socket = new Socket(host, puerto);
            BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
            PrintWriter out = new PrintWriter(socket.getOutputStream(), true);
            Scanner teclado = new Scanner(System.in)) {

            System.out.println("Conectado a " + host + ":" + puerto + ". Escribe 'bye' para salir.");

            while (true) {
                System.out.print("> ");
                if (!teclado.hasNextLine()) {   // Ctrl+D
                    out.println("bye");
                    break;
                }
                String mensaje = teclado.nextLine();
                out.println(mensaje);

                // Bloquea hasta recibir respuesta
                String respuesta = in.readLine();
                if (respuesta == null) {
                    System.out.println("El servidor cerró la conexión.");
                    break;
                }
                mostrar(respuesta);

                if (mensaje.trim().equalsIgnoreCase("bye")) {
                    break;
                }
            }
            System.out.println("Conexión cerrada.");

        } catch (UnknownHostException e) {
            System.out.println("No se encuentra el servidor '" + host + "'.");
        } catch (ConnectException e) {
            System.out.println("Servidor no disponible en " + host + ":" + puerto
                    + " (¿está arrancado? ¿firewall?).");
        } catch (IOException e) {
            System.out.println("Error de comunicación: " + e.getMessage());
        }
    }

    private static void mostrar(String respuesta) {
        System.out.println(formatear(respuesta));
    }

    /** Convierte "HIGH$$ n1 & s1 & ..." en lista numerada (también lo usa ClienteGUI). */
    static String formatear(String respuesta) {
        if (!respuesta.startsWith("HIGH$$")) {
            return respuesta;
        }
        String[] partes = respuesta.substring(6).trim().split("&");
        StringBuilder sb = new StringBuilder("--- Mejores puntuaciones ---");
        if (partes.length < 2) {
            sb.append("\n(vacío)");
        }
        for (int i = 0; i + 1 < partes.length; i += 2) {
            sb.append("\n").append(i / 2 + 1).append(". ")
                .append(partes[i].trim()).append(" - ").append(partes[i + 1].trim());
        }
        return sb.toString();
    }
}
