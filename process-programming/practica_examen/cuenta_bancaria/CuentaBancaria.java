package cuenta_bancaria;

public class CuentaBancaria implements Cuenta {
    private int saldo;

    @Override
    public synchronized void ingresar(int cantidad) throws InterruptedException {
        saldo = saldo + cantidad;
        notifyAll();
    }

    @Override
    public synchronized void retirar(int cantidad) throws InterruptedException {
        while (saldo < cantidad) {
            wait();
        }

        saldo = saldo - cantidad;
        notifyAll();

    }

    @Override
    public synchronized int saldo() {
        return saldo;
    }
}
