package almacen_limitado;

public class Productor extends Thread {
    private final Almacen almacen;
    private final int cantidad;
    private int total;

    public Productor(String nombre, Almacen almacen, int cantidad) {
        super(nombre);
        this.almacen = almacen;
        this.cantidad = cantidad;
    }

    @Override
    public void run() {
        for (int i = 0; i < cantidad; i++) {
            try {
                char c = (char) ('A' + (int) (Math.random() * 26));
                almacen.poner(c);
                Visor.mostrar(getName() + " pone " + c);
                total++;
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
