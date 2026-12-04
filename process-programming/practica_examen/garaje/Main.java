package garaje;

public class Main {

    public static void main(String[] args) throws InterruptedException {
        Garaje garaje = new GarajeLimitado(5);

        Coche c1 = new Coche("Coche1", garaje, 6);
        Coche c2 = new Coche("Coche2", garaje, 6);
        Coche c3 = new Coche("Coche3", garaje, 6);

        c1.start();
        c2.start();
        c3.start();

        c1.join();
        c2.join();
        c3.join();

        Visor.mostrar("Coche1 entró y salió " + c1.getTotal() + " veces");
        Visor.mostrar("Coche2 entró y salió " + c2.getTotal() + " veces");
        Visor.mostrar("Coche3 entró y salió " + c3.getTotal() + " veces");
    }
}
