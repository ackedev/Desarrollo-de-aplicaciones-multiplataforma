package almacen_limitado;

public class AlmacenLimitado implements Almacen {
    private final char[] buffer;
    private int cuenta;
    private int entrada;
    private int salida;

    public AlmacenLimitado(int capacidad) {
        this.buffer = new char[capacidad];
    }

    @Override
    public synchronized void poner(char c) throws InterruptedException {
        while (cuenta == buffer.length ) {
            wait();
        }
        buffer[entrada] = c;
        entrada++;
        entrada = entrada % buffer.length;
        cuenta++;

        notifyAll();
    }

    @Override
    public synchronized char sacar() throws InterruptedException {
        while (cuenta == 0) {
            wait();
        }

        char c = buffer[salida];
        salida ++;
        salida = salida % buffer.length;
        cuenta--;
        
        notifyAll();
        return c;
    }
}
