package model;
import java.util.Random;
public class Fire {
    private volatile int sparksPercentage =40;   // volatile: lo cambia el hilo de la UI y lo lee el del modelo
    private final int CoolPointsPercentage =30;
    private final int randomizer = 1;

    private final int width;
    private final int height;
    private final int [][]temperatures;

    private final Random random = new Random();



    public Fire(int width,int height){
        this.width=width;
        this.height=height;
        this.temperatures=new int[height][width];

    }
    public void sparksGeneration(){
        int base = height -1;
        for (int x = 0; x < width; x++) {
            if (random.nextInt(100)<sparksPercentage){
                temperatures[base][x]=255;
            }
        }
    }

    public void coolPointsGeneration(){
        int base = height -1;
        for (int x = 0; x < width; x++) {
            if (random.nextInt(100)<CoolPointsPercentage){
                temperatures[base][x]=0;
            }
        }

    }

    public  void updateFlames(){
        for(int y = height - 2; y >=0; y--){
            for (int x = 0; x < width; x++) {

                int actual = temperatures [y][x];
                int left = temperatures [y+1][Math.max(x-1, 0)];
                int center = temperatures [y+1][x];
                int right = temperatures [y+1][Math.min(x+1, width -1)];
            
                int t = (actual + left +right + center)/4 -1;

            temperatures[y][x] = Math.max(t, 0);
            
            }
        }
    }

    public void setSparksPercentage(int percentage){
        sparksPercentage = Math.max(0, Math.min(100, percentage));
    }

    // Borra todo el fuego (todas las temperaturas a 0)
    public void clear(){
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                temperatures[y][x] = 0;
            }
        }
    }

    public int [][] getTemperature(){return temperatures;}

    public int getWidth() {return width;}
    public int getHeight() {return height;}
}
