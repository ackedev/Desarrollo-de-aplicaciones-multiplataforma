package almacen_limitado;

public class Main {

    public static void main(String[] args) throws InterruptedException {
        Almacen almacen = new AlmacenLimitado(5);

        Productor p1 = new Productor("P1", almacen, 10);
        Productor p2 = new Productor("P2", almacen, 10);
        Consumidor c1 = new Consumidor("C1", almacen, 10);
        Consumidor c2 = new Consumidor("C2", almacen, 10);

        p1.start();
        p2.start();
        c1.start();
        c2.start();

        p1.join();
        p2.join();
        c1.join();
        c2.join();

        Visor.mostrar("P1 produjo " + p1.getTotal());
        Visor.mostrar("P2 produjo " + p2.getTotal());
        Visor.mostrar("C1 consumió " + c1.getTotal());
        Visor.mostrar("C2 consumió " + c2.getTotal());
    }
}
