package threads_withQueue;

public class caractNum implements Runnable {
    String num;
    private final Object llave;

    public caractNum (String num, Object llave) {
        this.num = num;
        this.llave = llave;

    }
    @Override 
    public void run () {
        synchronized (llave) {
            for (int i = 0; i < 20; i++) {
                System.out.println(num);
            }
        }
    }   
}
