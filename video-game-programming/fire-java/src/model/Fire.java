package model;
import java.util.Random;
public class Fire {
    // Valores por defecto: solo están aquí. La vista los recibe a través del presenter
    private int sparksPercentage = 40;
    private int coolPointsPercentage = 30;
    private int cooling = 1;               // 0-10: cuánto se enfría al subir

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
            if (random.nextInt(100)<coolPointsPercentage){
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
            
                // Enfriamiento aleatorio entre 0 y cooling (0 = no se enfría nada extra)
                int t = (actual + left + right + center)/4 - random.nextInt(cooling + 1);

            temperatures[y][x] = Math.max(t, 0);
            
            }
        }
    }

    public void setSparksPercentage(int percentage){
        sparksPercentage = Math.max(0, Math.min(100, percentage));
    }

    public void setCoolPointsPercentage(int percentage){
        coolPointsPercentage = Math.max(0, Math.min(100, percentage));
    }

    public void setCooling(int cooling){
        this.cooling = Math.max(0, Math.min(10, cooling));
    }

    public int getSparksPercentage(){ return sparksPercentage; }
    public int getCoolPointsPercentage(){ return coolPointsPercentage; }
    public int getCooling(){ return cooling; }

    public int [][] getTemperature(){return temperatures;}

    public int getWidth() {return width;}
    public int getHeight() {return height;}
}
