package print10threads;

public class Caracteres implements Runnable {
    private String caracter;
    private int indice;
    long[] tiempos;

    public Caracteres (String caracter, int indice, long[] tiempos) {
        this.caracter = caracter;
        this.indice = indice;
        this.tiempos = tiempos;

    }

    @Override 
    public void run() {
        long tiempoInicio = System.nanoTime();
        

        for (int i= 0; i < 5000; i++) {
            System.out.println(caracter);
        }
        long tiempoFinal = System.nanoTime();
        
        long tiempoCalculado = (tiempoFinal - tiempoInicio) / 1_000_000 ; 
        tiempos [indice] = tiempoCalculado; 
    }
}   