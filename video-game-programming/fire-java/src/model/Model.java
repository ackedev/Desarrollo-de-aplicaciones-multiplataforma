package model;

import java.awt.Color;
import java.awt.image.BufferedImage;

public class Model implements IModel, Runnable {
    private final int width = 320;
    private final int height = 200;
    private final int frameMS = 33;  // 30fps

    private volatile boolean running = true;   // Start/Stop del panel

    private final Fire fire;
    private final Render render;

    public Model() {
        fire = new Fire(width, height);
        render = new Render(fire, Palette.createPalette());
    }

    @Override
    public void start() {
        Thread thread = new Thread(this, "Model-Fire");         // Modelo incia el hilo
        thread.setDaemon(true);                                 // El hilo se cierra al cerrar el program
        thread.start();                                         // El hilo ejecuta

    }

    @Override
    public void run() {
        while (true) {
            if (running) update();
            try {
                Thread.sleep(frameMS);

            } catch (InterruptedException e) {
                return;
            }
        }
    }

    private synchronized void update() {
        fire.sparksGeneration();
        fire.coolPointsGeneration();
        fire.updateFlames();

    }
    
    @Override
    public void setRunning(boolean running) { this.running = running; }

    // Para la animación y borra el fuego (el "humo" de la pantalla desaparece)
    @Override
    public synchronized void extinguish() {
        running = false;
        fire.clear();
    }

    @Override
    public void setPower(int percentage) { fire.setSparksPercentage(percentage); }

    @Override
    public void setColor(Color color) {
        render.setPalette(color == null ? Palette.createPalette() : Palette.createPalette(color));
    }

    @Override
    public BufferedImage getImage() {
        return render.getImage(fire);
    }

}
