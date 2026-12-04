package garaje_runnable;

public interface Garaje {
    // Crea un método para cuando un coche entre en el garaje.
    void entrar() throws InterruptedException;

    // Crea un método para cuando un coche salga del garaje.
    void salir() throws InterruptedException;
}
