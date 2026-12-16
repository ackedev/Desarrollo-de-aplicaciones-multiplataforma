package view;

import java.awt.Canvas;
import java.awt.Color;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;


public class Viewer extends Canvas{
    private volatile BufferedImage image;
    private BufferedImage back;   // buffer doble: se dibuja aquí y luego se copia de una vez

    public Viewer(){
        setBackground(Color.WHITE);   // El cuadro del fuego es blanco (modo oscuro no lo toca)
    }

    public void setImage(BufferedImage image){
        this.image = image;
        repaint(); // Vuelve a dibujar -> Canvas
    }

    // Funciones que salen del canvas
    @Override
    public void paint(Graphics g) {
        int w = getWidth();
        int h = getHeight();
        if (w <= 0 || h <= 0) return;

        // Si borrásemos aquí directamente, el usuario vería destellos blancos entre el borrado y el dibujo
        if (back == null || back.getWidth() != w || back.getHeight() != h) {
            back = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        }
        Graphics2D bg = back.createGraphics();
        bg.setColor(getBackground());
        bg.fillRect(0, 0, w, h);

        BufferedImage img = image;
        if (img != null) {
            bg.drawImage(img, 0, 0, w, h, null);
        }
        bg.dispose();

        g.drawImage(back, 0, 0, null);   // una sola copia: sin parpadeo
    }

    @Override
    public void update(Graphics g){
        paint(g);
    }
}
