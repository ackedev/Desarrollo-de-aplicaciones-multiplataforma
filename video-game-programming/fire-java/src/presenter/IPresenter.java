package presenter;

import java.awt.Color;
import java.awt.image.BufferedImage;

public interface IPresenter {
        void start();
        BufferedImage getImage();
        void onStart();
        void onStop();
        void onPowerChanged(int percentage);
        void onColorChanged(Color color);
        void onExtinguish();
}
