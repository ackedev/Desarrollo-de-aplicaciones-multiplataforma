package threads_withQueue;

public class caractLetras implements Runnable {
    String caracter;
    private final Object llave2;

    public caractLetras (String caracter, Object llave2) {
        this.caracter = caracter;
        this.llave2 = llave2;
    }

    @Override 
    public void run() {
        synchronized (llave2) {
            for (int i = 0; i < 20; i++) {
                System.out.println(caracter);
            }
        }
    }
}
