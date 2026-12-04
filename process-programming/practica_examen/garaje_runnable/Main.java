package garaje_runnable;

public class Main {

    public static void main(String[] args) throws InterruptedException {
        Garaje garaje = new GarajeLimitado(5);

        Coche c1 = new Coche(garaje, 6);
        Coche c2 = new Coche(garaje, 6);
        Coche c3 = new Coche(garaje, 6);

        Thread h1 = new Thread(c1, "Coche1");
        Thread h2 = new Thread(c2, "Coche2");
        Thread h3 = new Thread(c3, "Coche3");

        h1.start();
        h2.start();
        h3.start();

        h1.join();
        h2.join();
        h3.join();

        Visor.mostrar("Coche1 entró y salió " + c1.getTotal() + " veces");
        Visor.mostrar("Coche2 entró y salió " + c2.getTotal() + " veces");
        Visor.mostrar("Coche3 entró y salió " + c3.getTotal() + " veces");
    }
}
