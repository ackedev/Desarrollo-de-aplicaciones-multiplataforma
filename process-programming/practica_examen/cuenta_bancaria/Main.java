package cuenta_bancaria;

public class Main {

    public static void main(String[] args) throws InterruptedException {
        Cuenta cuenta = new CuentaBancaria();

        Ingresador i1 = new Ingresador("Ingresador1", cuenta, 3, 10);
        Ingresador i2 = new Ingresador("Ingresador2", cuenta, 3, 10);
        Retirador r1 = new Retirador("Retirador1", cuenta, 3, 10);
        Retirador r2 = new Retirador("Retirador2", cuenta, 3, 10);

        i1.start();
        i2.start();
        r1.start();
        r2.start();

        i1.join();
        i2.join();
        r1.join();
        r2.join();

        Visor.mostrar("Ingresador1 hizo " + i1.getTotal() + " ingresos");
        Visor.mostrar("Ingresador2 hizo " + i2.getTotal() + " ingresos");
        Visor.mostrar("Retirador1 hizo " + r1.getTotal() + " retiradas");
        Visor.mostrar("Retirador2 hizo " + r2.getTotal() + " retiradas");
        Visor.mostrar("Saldo final: " + cuenta.saldo());
    }
}
