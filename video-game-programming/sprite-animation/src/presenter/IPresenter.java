package src.presenter;

import java.util.List;

import src.model.SpriteDTO;

public interface IPresenter {
    void start();

    // Lo que la View pide
    List<String> getSpriteNames();
    List<SpriteDTO> getSprites();
    int getAreaWidth();
    int getAreaHeight();
    int getFps();

    // Lo que la View avisa
    void selectSprite(int spriteIndex, int count);
    void setFps(int fps);
    void startAnimation();
    void stopAnimation();
}
