package ping_pong;

public class Jugador extends Thread {
    private final Mesa mesa;
    private final int id;
    private final int golpes;
    private int total;

    public Jugador(String nombre, Mesa mesa, int id, int golpes) {
        super(nombre);
        this.mesa = mesa;
        this.id = id;
        this.golpes = golpes;
    }

    @Override
    public void run() {
        // TODO: repetir 'golpes' veces: golpear con 'id' y contar en total
        // TODO: tratar InterruptedException (Thread.currentThread().interrupt() y return)
    }

    public int getTotal() {
        return total;
    }
}
