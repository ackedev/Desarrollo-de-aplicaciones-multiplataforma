package cuenta_bancaria;

public class Ingresador extends Thread {
    private final Cuenta cuenta;
    private final int veces;
    private final int cantidad;
    private int total;

    public Ingresador(String nombre, Cuenta cuenta, int veces, int cantidad) {
        super(nombre);
        this.cuenta = cuenta;
        this.veces = veces;
        this.cantidad = cantidad;
    }

    @Override
    public void run() {
        try {
            for (int i = 0; i < veces; i++) {
                total++;
                cuenta.ingresar(cantidad);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
    }

    public int getTotal() {
        return total;
    }
}
