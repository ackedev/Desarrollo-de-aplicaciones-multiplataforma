package model;

import java.awt.Color;
import java.awt.image.BufferedImage;

public interface IModel {
    void start();
    BufferedImage getImage();
    void setRunning(boolean running);
    void setPower(int percentage);          // hot points (chispas)
    void setCoolPoints(int percentage);
    void setCooling(int cooling);           // 0-10
    void setColor(Color color);   // null = fuego original
}
