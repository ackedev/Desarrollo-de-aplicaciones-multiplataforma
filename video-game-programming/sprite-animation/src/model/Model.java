package src.model;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

// Los métodos son synchronized porque los usan dos hilos:
// el de Swing (botones) y el de la animación (Thread.sleep).
public class Model implements IModel {
    private static final int AREA_WIDTH = 600;
    private static final int AREA_HEIGHT = 400;
    private static final int DEFAULT_FPS = 10;

    private final List<SpriteSheet> sheets = new ArrayList<>();
    private final List<SpriteInstance> instances = new ArrayList<>();
    private final Random random = new Random();
    private int selected = 0;
    private int fps = DEFAULT_FPS;

    @Override
    public synchronized void start() {
        try {
            // nombre, archivo, columnas, filas, fila inicial, frames reales, escala
            sheets.add(new SpriteSheet("Pájaro", "resources/sprites/spritesheet.png", 8, 1, 0, 8, 0.1));
            sheets.add(new SpriteSheet("Perro", "resources/sprites/dog_medium.png", 6, 6, 1, 6, 2.0));
            sheets.add(new SpriteSheet("Tortuga", "resources/sprites/turtle_walk.png", 6, 1, 0, 6, 2.0));
        } catch (IOException e) {
            throw new RuntimeException("Error cargando sprites (¿ejecutas desde sprite-animation/?)", e);
        }
        setSelection(0, 1);
    }

    @Override
    public synchronized List<String> getSpriteNames() {
        List<String> names = new ArrayList<>();
        for (SpriteSheet s : sheets) {
            names.add(s.getName());
        }
        return names;
    }

    @Override
    public synchronized void setSelection(int spriteIndex, int count) {
        if (spriteIndex < 0 || spriteIndex >= sheets.size()) {
            return;
        }
        selected = spriteIndex;
        SpriteSheet sheet = sheets.get(selected);

        instances.clear();
        for (int i = 0; i < count; i++) {
            int x = random.nextInt(AREA_WIDTH - sheet.getFrameWidth());
            int y = random.nextInt(AREA_HEIGHT - sheet.getFrameHeight());
            int startFrame = random.nextInt(sheet.getTotalFrames()); // desfasadas
            instances.add(new SpriteInstance(sheet, x, y, startFrame));
        }
    }

    @Override
    public synchronized void update() {
        for (SpriteInstance s : instances) {
            s.update();
        }
    }

    @Override
    public synchronized List<SpriteDTO> getSprites() {
        List<SpriteDTO> list = new ArrayList<>();
        for (SpriteInstance s : instances) {
            list.add(s.toDTO());
        }
        return list;
    }

    @Override
    public synchronized void setFps(int fps) {
        this.fps = Math.max(1, fps); // evita dividir entre 0
    }

    @Override
    public synchronized int getFps() { return fps; }

    @Override
    public int getAreaWidth() { return AREA_WIDTH; }

    @Override
    public int getAreaHeight() { return AREA_HEIGHT; }
}
