package almacen_limitado;

public class Consumidor extends Thread {
    private final Almacen almacen;
    private final int cantidad;
    private int total;

    public Consumidor(String nombre, Almacen almacen, int cantidad) {
        super(nombre);
        this.almacen = almacen;
        this.cantidad = cantidad;
    }

    @Override
    public void run() {
        for (int i = 0; i < cantidad; i++) {
            try {
                char c = almacen.sacar();
                Visor.mostrar(getName() + " saca " + c);
                total ++;
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    public int getTotal() {
        return total;
    }
}