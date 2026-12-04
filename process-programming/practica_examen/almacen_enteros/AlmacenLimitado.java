package almacen_enteros;

public class AlmacenLimitado implements Almacen {
    private final int[] buffer;
    private int cuenta;
    private int entrada;
    private int salida;

    public AlmacenLimitado(int capacidad) {
        this.buffer = new int[capacidad];
    }

    @Override
    public synchronized void poner(int numero) throws InterruptedException {
        // TODO: mientras esté lleno, esperar (while + wait)
        // TODO: guardar numero en buffer[entrada], avanzar entrada y cuenta
        // TODO: avisar a los demás (notifyAll)
    }

    @Override
    public synchronized int sacar() throws InterruptedException {
        // TODO: mientras esté vacío, esperar (while + wait)
        // TODO: leer buffer[salida], avanzar salida (circular) y reducir cuenta
        // TODO: avisar a los demás (notifyAll)
        throw new UnsupportedOperationException("pendiente");
    }
}
