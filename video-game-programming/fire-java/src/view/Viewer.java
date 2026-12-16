package view;

import java.awt.Canvas;
import java.awt.Color;
import java.awt.Graphics;
import java.awt.image.BufferedImage;


public class Viewer extends Canvas{
    private volatile BufferedImage image;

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
        // Pinta primero el fondo blanco: los píxeles transparentes del fuego dejan ver este color
        g.setColor(getBackground());
        g.fillRect(0, 0, getWidth(), getHeight());

        BufferedImage img = image;
        if (img != null) {
            g.drawImage(img, 0, 0, getWidth(), getHeight(), null);
        }
    }

    @Override
    public void update(Graphics g){
        paint(g);
    }
}
