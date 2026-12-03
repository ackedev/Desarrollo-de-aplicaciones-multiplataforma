package model;

import java.awt.image.BufferedImage;

public class Render {
    private final Fire fire;
    private volatile Palette palette;
    private final BufferedImage image;

    public Render (Fire fire,Palette palette){
        this.fire=fire;
        this.palette=palette;
        this.image= new BufferedImage(fire.getWidth(),fire.getHeight(),BufferedImage.TYPE_INT_ARGB);
    
    }

    public void setPalette(Palette palette){
        this.palette = palette;
    }

    public BufferedImage getImage(Fire fire){
        Palette palette = this.palette;   // una sola lectura por frame
        int[][] temperatures = fire.getTemperature();

        for (int y = 0; y < fire.getHeight(); y++) {
            for (int x = 0; x < fire.getWidth(); x++) {
                image.setRGB(x, y, palette.color(temperatures[y][x]));
            }
        }
        return image;
    }
}
