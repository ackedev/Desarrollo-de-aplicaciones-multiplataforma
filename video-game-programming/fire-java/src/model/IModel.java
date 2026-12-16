package model;

import java.awt.Color;
import java.awt.image.BufferedImage;

public interface IModel {
    void start();
    BufferedImage getImage();
    void setRunning(boolean running);
    void setPower(int percentage);
    void setColor(Color color);   // null = fuego original
    void extinguish();            // para y borra el fuego
}
