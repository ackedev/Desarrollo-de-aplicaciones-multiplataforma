package ping_pong;

public class Main {

    public static void main(String[] args) throws InterruptedException {
        Mesa mesa = new MesaLimitada();

        Jugador j1 = new Jugador("Jugador1", mesa, 1, 5);
        Jugador j2 = new Jugador("Jugador2", mesa, 2, 5);

        j1.start();
        j2.start();

        j1.join();
        j2.join();

        Visor.mostrar("Jugador1 golpeó " + j1.getTotal() + " veces");
        Visor.mostrar("Jugador2 golpeó " + j2.getTotal() + " veces");
    }
}
