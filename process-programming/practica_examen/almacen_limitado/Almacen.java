package almacen_limitado;

public interface Almacen {
    void poner(char c) throws InterruptedException;
    char sacar() throws InterruptedException;
}
