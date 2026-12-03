package src.model;

// Una copia concreta de un sprite en pantalla: su hoja, su posición y su frame actual.
public class SpriteInstance {
    private final SpriteSheet sheet;
    private int x;
    private int y;
    private int frame;

    public SpriteInstance(SpriteSheet sheet, int x, int y, int startFrame) {
        this.sheet = sheet;
        this.x = x;
        this.y = y;
        this.frame = startFrame;
    }

    public void update() {
        frame = (frame + 1) % sheet.getTotalFrames(); // when reaching the and, goes back to 0
    }

    public SpriteDTO toDTO() {
        return new SpriteDTO(sheet.getFrame(frame), x, y);
    }
}
