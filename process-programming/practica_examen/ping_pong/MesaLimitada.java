package ping_pong;

public class MesaLimitada implements Mesa {
    private int turno = 1;

    @Override
    public synchronized void golpear(int jugador) throws InterruptedException {
        // TODO: mientras no sea el turno de 'jugador', esperar (while + wait)
        // TODO: mostrar el golpe con Visor
        // TODO: cambiar el turno al otro jugador
        // TODO: avisar a los demás (notifyAll)
    }
}
