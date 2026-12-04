package threads_withQueue;

public class Main {

    public static void main(String[] args) throws InterruptedException {
        Thread[] hilos = new Thread [10];
        final Object bloqNum = new Object();
        final Object bloqLetras = new Object();

        hilos[0] = new Thread(new caractLetras("Ñ", bloqLetras));
        hilos[9] = new Thread(new caractNum("3", bloqNum));
        hilos[8] = new Thread(new caractNum("0", bloqNum));
        hilos[1] = new Thread(new caractLetras("H", bloqLetras));
        hilos[2] = new Thread(new caractLetras("A", bloqLetras));
        hilos[3] = new Thread(new caractLetras("Y", bloqLetras));
        hilos[4] = new Thread(new caractLetras("T", bloqLetras));
        hilos[5] = new Thread(new caractNum("1", bloqNum));
        hilos[6] = new Thread(new caractNum("6", bloqNum));
        hilos[7] = new Thread(new caractNum("8", bloqNum));
        
        for (int i = 0; i < hilos.length; i++) {
            hilos[i].start();
        }        
    }
}
