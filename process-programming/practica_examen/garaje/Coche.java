package garaje;

public class Coche extends Thread {
    private final Garaje garaje;
    private final int vueltas;
    private int total;

    public Coche(String nombre, Garaje garaje, int vueltas) {
        super(nombre);
        this.garaje = garaje;
        this.vueltas = vueltas;
    }

    @Override
    public void run() {
        try {
            for (int i = 0; i < vueltas; i++) {
            garaje.entrar();
            
            garaje.salir();
            total++;
        }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }

        
        // TODO: repetir 'vueltas' veces: entrar, contar en total y salir
        // TODO: tratar InterruptedException (Thread.currentThread().interrupt() y return)
    }

    public int getTotal() {
        return total;
    }
}
