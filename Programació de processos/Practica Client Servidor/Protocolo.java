import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;

/**
 * Protocolo (una línea por mensaje):
 *   get                      -> "HIGH$$ nombre & puntos & ..."
 *   score nombre & puntos &  -> "OK" o "ERROR: ..."
 *   bye                      -> "Adiós" y se cierra la conexión
 */
public class Protocolo {

    public static final int PUERTO = 1234;

    /** Atiende a un cliente hasta que envía "bye" o se corta la conexión. */
    public static void atenderCliente(BufferedReader in, PrintWriter out,
                                      String nombre, HighScores hs) {
        try {
            String linea;
            // null = el cliente cerró o falló la red
            while ((linea = in.readLine()) != null) {
                System.out.println("[" + nombre + "] mensaje: " + linea);
                if (linea.trim().equalsIgnoreCase("bye")) {
                    out.println("Adiós");
                    break;
                }
                out.println(responder(linea, hs));
            }
        } catch (IOException e) {
            System.out.println("[" + nombre + "] error de E/S: " + e.getMessage());
        }
    }

    private static String responder(String linea, HighScores hs) {
        String l = linea.trim();
        if (l.equalsIgnoreCase("get")) {
            return hs.toString();
        }
        if (l.length() >= 6 && l.substring(0, 5).equalsIgnoreCase("score")) {
            // se quita "score" y se pasa el resto: " nombre & puntos &"
            return hs.addScore(l.substring(5)) ? "OK" : "ERROR: formato 'score nombre & puntos &'";
        }
        return "ERROR: mensaje desconocido (usa get, score o bye)";
    }
}
