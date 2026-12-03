package src.model;

import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;

import javax.imageio.ImageIO;

// Una hoja de sprites cortada en frames. Es genérica: solo necesita columnas, filas y nº de frames.
public class SpriteSheet {
    private final String name;
    private final BufferedImage[] frames;
    private final int frameWidth;
    private final int frameHeight;

    // rows: filas de toda la hoja. startRow: fila donde empieza la animación (0 = primera).
    
    public SpriteSheet(String name, String path, int cols, int rows, int startRow, int totalFrames, double scale) throws IOException {
        this.name = name;

        BufferedImage sheet = ImageIO.read(new File(path));
        if (sheet == null) {
            throw new IOException("No se pudo leer la imagen: " + path);
        }

        // Tamaño de cada celda (pizarra: 400 px / 4 columnas = 100 px)
        int cellWidth = sheet.getWidth() / cols;
        int cellHeight = sheet.getHeight() / rows;
        frameWidth = (int) (cellWidth * scale);
        frameHeight = (int) (cellHeight * scale);

        // Recut and scale frames once. 
        frames = new BufferedImage[totalFrames];
        for (int n = 0; n < totalFrames; n++) {
            int col = n % cols;                 // pizarra: c = n % numCols
            int row = startRow + n / cols;      // pizarra: r = n / numCols (+ fila inicial)
            BufferedImage cell = sheet.getSubimage(col * cellWidth, row * cellHeight, cellWidth, cellHeight);

            BufferedImage scaled = new BufferedImage(frameWidth, frameHeight, BufferedImage.TYPE_INT_ARGB);
            Graphics2D g = scaled.createGraphics();
            
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, scale > 1
                    ? RenderingHints.VALUE_INTERPOLATION_NEAREST_NEIGHBOR
                    : RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g.drawImage(cell, 0, 0, frameWidth, frameHeight, null);
            g.dispose();
            frames[n] = scaled;
        }
    }

    public String getName() { return name; }
    public int getTotalFrames() { return frames.length; }
    public int getFrameWidth() { return frameWidth; }
    public int getFrameHeight() { return frameHeight; }
    public BufferedImage getFrame(int n) { return frames[n]; }
}
