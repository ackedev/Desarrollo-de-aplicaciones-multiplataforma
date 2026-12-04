package almacen_enteros;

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
        // TODO: sacar 'cantidad' números del almacén, mostrarlos con Visor y contar en total
    }

    public int getTotal() {
        return total;
    }
}
