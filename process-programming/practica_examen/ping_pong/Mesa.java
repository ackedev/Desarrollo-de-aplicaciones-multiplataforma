package ping_pong;

public interface Mesa {
    // Crea un método para golpear la pelota: solo si es el turno de ese jugador.
    void golpear(int jugador) throws InterruptedException;
}
