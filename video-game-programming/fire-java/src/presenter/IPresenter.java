package presenter;

import java.awt.image.BufferedImage;

public interface IPresenter {
        void start();
        BufferedImage getImage();
        void onStart();
        void onStop();
        void onSparksChanged(int percentage);
        void onCoolPointsChanged(int percentage);
        void onCoolingChanged(int cooling);
}
