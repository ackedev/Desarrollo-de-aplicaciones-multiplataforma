/** Un par nombre/puntuación de la lista. */
public class ScoreInfo implements Comparable<ScoreInfo> {
    private final String nombre;
    private final int puntos;

    public ScoreInfo(String nombre, int puntos) {
        this.nombre = nombre;
        this.puntos = puntos;
    }

    public String getNombre() { return nombre; }
    public int getPuntos() { return puntos; }

    /** Orden descendente: la mayor puntuación va primero. */
    @Override
    public int compareTo(ScoreInfo otro) {
        return Integer.compare(otro.puntos, this.puntos);
    }

    /** Formato del protocolo: "nombre & puntos &" */
    @Override
    public String toString() {
        return nombre + " & " + puntos + " &";
    }
}
