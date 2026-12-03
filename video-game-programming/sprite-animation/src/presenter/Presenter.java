package src.presenter;

import java.util.List;

import src.model.IModel;
import src.model.SpriteDTO;
import src.view.IView;

public class Presenter implements IPresenter {
    private final IModel model;
    private final IView view;
    private Thread animationThread; // null = parado

    public Presenter(IModel model, IView view) {
        this.model = model;
        this.view = view;
    }

    @Override
    public void start() {
        view.setPresenter(this);
        model.start();
        view.start();
    }

    @Override
    public void startAnimation() {
        if (animationThread != null) {
            return; 
        }
        animationThread = new Thread(this::loop, "Animation");
        animationThread.setDaemon(true); // no impide cerrar el programa
        animationThread.start();
    }

    @Override
    public void stopAnimation() {
        if (animationThread != null) {
            animationThread.interrupt(); // despierta el sleep y el bucle termina
            animationThread = null;
        }
    }

    // Thread cycle: Update, paint, sleep.
    private void loop() {
        while (!Thread.currentThread().isInterrupted()) {
            model.update();
            view.repaint();
            try {
                Thread.sleep(1000 / model.getFps());
            } catch (InterruptedException e) {
                return;
            }
        }
    }

    @Override
    public void selectSprite(int spriteIndex, int count) {
        model.setSelection(spriteIndex, count);
        view.repaint(); // así se ve el cambio aunque esté parado
    }

    @Override
    public void setFps(int fps) { model.setFps(fps); }

    @Override
    public int getFps() { return model.getFps(); }

    @Override
    public List<String> getSpriteNames() { return model.getSpriteNames(); }

    @Override
    public List<SpriteDTO> getSprites() { return model.getSprites(); }

    @Override
    public int getAreaWidth() { return model.getAreaWidth(); }

    @Override
    public int getAreaHeight() { return model.getAreaHeight(); }
}
