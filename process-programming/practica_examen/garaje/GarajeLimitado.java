package garaje;

public class GarajeLimitado implements Garaje {
    private final int capacidad;
    private int ocupadas;

    public GarajeLimitado(int capacidad) {
        this.capacidad = capacidad;
    }

    @Override
    public synchronized void entrar() throws InterruptedException {

        while (ocupadas == capacidad ) {
            wait();
        }
        ocupadas += 1;

        if (ocupadas * 100 >= 80 * capacidad) {
            String mensaje = "El garaje ha llegado al 80% de su capacidad";
            Visor.mostrar(mensaje);
        }

        notifyAll();
    }

    @Override
    public synchronized void salir() throws InterruptedException {
        while (ocupadas == 0) {
            wait();
        }
        ocupadas = ocupadas - 1;

        if (ocupadas * 100 >= 80 * capacidad) {
            String mensaje = "El garaje ha llegado al 80% de su capacidad";
            Visor.mostrar(mensaje);
        }

        notifyAll();
    }
}
