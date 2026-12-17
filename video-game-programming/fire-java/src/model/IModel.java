package model;

import java.awt.image.BufferedImage;

public interface IModel {
    void start();
    BufferedImage getImage();
    void setRunning(boolean running);
    void setSparksPercentage(int percentage);
    void setCoolPointsPercentage(int percentage);
    void setCooling(int cooling);           // 0-10
    int getSparksPercentage();
    int getCoolPointsPercentage();
    int getCooling();
}
