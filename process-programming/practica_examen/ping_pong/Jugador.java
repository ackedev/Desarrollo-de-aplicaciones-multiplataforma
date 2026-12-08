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
        try {
            for (int i = 0; i < golpes; i++) {
                mesa.golpear(id);
                total++;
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
