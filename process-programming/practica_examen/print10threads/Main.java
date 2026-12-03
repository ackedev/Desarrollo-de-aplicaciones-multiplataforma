package print10threads;

public class Main{
    public static void main(String[] args) throws InterruptedException{
        String[] simbolos = {"A","H","@","L","?","º","K","-","M","Ç"};
        long[] tiempos = new long[10];
        Thread[] hilos = new Thread[10];

        for (int i = 0; i < 10; i++){
            hilos[i] = new Thread(new Caracteres(simbolos[i], i, tiempos));
        }

        for (int i = 0; i <10; i ++) {
            hilos[i].start();

        }   
        
        for (int i = 0; i < 10; i++) {
            hilos[i].join();
        }

        for (int i = 0; i < 10; i++) {
            System.out.println("Hilo " + i + " con el caracter " + simbolos[i] + " tardó: " + tiempos[i] + " ms");
        }
    }
}