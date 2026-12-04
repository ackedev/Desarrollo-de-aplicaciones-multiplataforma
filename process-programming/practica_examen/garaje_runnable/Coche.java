package garaje_runnable;

public class Coche implements Runnable {
    private final Garaje garaje;
    private final int vueltas;
    private int total;

    public Coche(Garaje garaje, int vueltas) {
        this.garaje = garaje;
        this.vueltas = vueltas;
    }

    @Override
    public void run() {
        // TODO: repetir 'vueltas' veces: entrar, dormir un poco con Thread.sleep, salir y contar en total
        // TODO: tratar InterruptedException (Thread.currentThread().interrupt() y return)
    }

    public int getTotal() {
        return total;
    }
}
