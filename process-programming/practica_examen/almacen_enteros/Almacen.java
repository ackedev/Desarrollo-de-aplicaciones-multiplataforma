package almacen_enteros;

public interface Almacen {
    void poner(int numero) throws InterruptedException;
    int sacar() throws InterruptedException;
}
