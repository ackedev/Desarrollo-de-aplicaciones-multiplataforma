import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Las 10 mejores puntuaciones, guardadas en scores.txt.
 * synchronized: varios hilos comparten el objeto y solo uno entra a la vez.
 */
public class HighScores {
    private static final int MAX = 10;
    private static final Path FICHERO = Path.of("scores.txt");

    private final List<ScoreInfo> scores = new ArrayList<>();

    public HighScores() {
        cargar();
    }

    /** Devuelve "HIGH$$ nombre1 & puntos1 & ..." */
    public synchronized String toString() {
        StringBuilder sb = new StringBuilder("HIGH$$");
        for (ScoreInfo s : scores) {
            sb.append(" ").append(s);
        }
        return sb.toString();
    }

    /** Añade " nombre & puntos &"; devuelve false si el formato no es válido. */
    public synchronized boolean addScore(String linea) {
        String[] partes = linea.split("&");
        if (partes.length < 2) return false;
        String nombre = partes[0].trim();
        if (nombre.isEmpty()) return false;
        try {
            int puntos = Integer.parseInt(partes[1].trim());
            scores.add(new ScoreInfo(nombre, puntos));
        } catch (NumberFormatException e) {
            return false;
        }
        Collections.sort(scores);
        while (scores.size() > MAX) {
            scores.remove(scores.size() - 1);   // se descarta la peor
        }
        guardar();
        return true;
    }

    private void cargar() {
        if (!Files.exists(FICHERO)) return;
        try {
            for (String linea : Files.readAllLines(FICHERO)) {
                addScoreSinGuardar(linea);
            }
            Collections.sort(scores);
        } catch (IOException e) {
            System.out.println("No se pudo leer scores.txt: " + e.getMessage());
        }
    }

    private void addScoreSinGuardar(String linea) {
        String[] partes = linea.split("&");
        if (partes.length < 2) return;
        try {
            scores.add(new ScoreInfo(partes[0].trim(), Integer.parseInt(partes[1].trim())));
        } catch (NumberFormatException e) {
            // línea corrupta: se ignora
        }
    }

    private void guardar() {
        List<String> lineas = new ArrayList<>();
        for (ScoreInfo s : scores) lineas.add(s.toString());
        try {
            Files.write(FICHERO, lineas);
        } catch (IOException e) {
            System.out.println("No se pudo guardar scores.txt: " + e.getMessage());
        }
    }
}
