package model;

import java.awt.image.BufferedImage;

public class Model implements IModel, Runnable {
    private final int width = 320;
    private final int height = 200;
    private final int frameMS = 33;  // 30fps

    private boolean running = true;   // Start/Stop del panel

    private final Fire fire;
    private final Render render;

    public Model() {
        fire = new Fire(width, height);
        render = new Render(width, height, Palette.createPalette());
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
            update();
            try {
                Thread.sleep(frameMS);

            } catch (InterruptedException e) {
                return;
            }
        }
    }

    // Todos los métodos del modelo son synchronized: comparten el mismo candado (this),
    // así el hilo del modelo, el de la vista y el de eventos nunca tocan el fuego a la vez
    private synchronized void update() {
        if (!running) return;
        fire.sparksGeneration();
        fire.coolPointsGeneration();
        fire.updateFlames();
    }

    @Override
    public synchronized BufferedImage getImage() {
        return render.getImage(fire);
    }

    @Override
    public synchronized void setRunning(boolean running) { this.running = running; }

    @Override
    public synchronized void setSparksPercentage(int percentage) { fire.setSparksPercentage(percentage); }

    @Override
    public synchronized void setCoolPointsPercentage(int percentage) { fire.setCoolPointsPercentage(percentage); }

    @Override
    public synchronized void setCooling(int cooling) { fire.setCooling(cooling); }

    @Override
    public synchronized int getSparksPercentage() { return fire.getSparksPercentage(); }

    @Override
    public synchronized int getCoolPointsPercentage() { return fire.getCoolPointsPercentage(); }

    @Override
    public synchronized int getCooling() { return fire.getCooling(); }

}
