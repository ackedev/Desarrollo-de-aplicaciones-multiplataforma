package src.model;

import java.util.List;

public interface IModel {
    void start();                                   // carga los spritesheets
    List<String> getSpriteNames();                  
    void setSelection(int spriteIndex, int count);  // 1 tipo de sprite, "count" copias
    void update();                                  // avanza 1 frame de todas las copias
    List<SpriteDTO> getSprites();                   // qué hay que pintar ahora mismo
    void setFps(int fps);
    int getFps();
    int getAreaWidth();
    int getAreaHeight();
}
