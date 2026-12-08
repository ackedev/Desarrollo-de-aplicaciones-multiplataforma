package ping_pong;

public class MesaLimitada implements Mesa {
    private int turno = 1;

    @Override
    public synchronized void golpear(int jugador) throws InterruptedException {
        while (turno != jugador) {
            wait();
        }

        Visor.mostrar("Jugador: " + jugador + " golpea");

        turno = 3 - turno;
        notifyAll();
    }
}
