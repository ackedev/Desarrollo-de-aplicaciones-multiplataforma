package almacen_enteros;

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
        // TODO: poner 'cantidad' números en el almacén, mostrarlos con Visor y contar en total
    }

    public int getTotal() {
        return total;
    }
}
