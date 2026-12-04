package cuenta_bancaria;

public interface Cuenta {
    // Crea un método para ingresar dinero en la cuenta.
    void ingresar(int cantidad) throws InterruptedException;

    // Crea un método para retirar dinero: espera si no hay saldo suficiente.
    void retirar(int cantidad) throws InterruptedException;

    int saldo();
}
