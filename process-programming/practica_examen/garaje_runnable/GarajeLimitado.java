package garaje_runnable;

public class GarajeLimitado implements Garaje {
    private final int capacidad;
    private int ocupadas;

    public GarajeLimitado(int capacidad) {
        this.capacidad = capacidad;
    }

    @Override
    public synchronized void entrar() throws InterruptedException {
        // TODO: mientras esté lleno, esperar (while + wait)
        // TODO: sumar una plaza ocupada
        // TODO: si llega al 80 %, mostrar el aviso con Visor (comparación con enteros, sin dividir)
        // TODO: avisar a los demás (notifyAll)
    }

    @Override
    public synchronized void salir() throws InterruptedException {
        // TODO: mientras esté vacío, esperar (while + wait)
        // TODO: restar una plaza ocupada
        // TODO: avisar a los demás (notifyAll)
    }
}
