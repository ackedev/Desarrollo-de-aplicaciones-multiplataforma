package presenter;

import java.awt.image.BufferedImage;

import model.IModel;
import view.IView;

public class Presenter implements IPresenter {
    private final IModel model;
    private final IView view;


    public Presenter (IModel model,IView view){
        this.model = model;
        this.view = view;
    }

    @Override
    public void start(){
        // Los valores por defecto viven solo en el modelo: la vista los recibe aquí
        view.showValues(model.getSparksPercentage(), model.getCoolPointsPercentage(), model.getCooling());
        view.setPresenter(this);
        model.start();
        view.start();
    }

    @Override
    public BufferedImage getImage(){
        return model.getImage();
    }

    @Override public void onStart(){ model.setRunning(true); }
    @Override public void onStop(){ model.setRunning(false); }
    @Override public void onSparksChanged(int percentage){ model.setSparksPercentage(percentage); }
    @Override public void onCoolPointsChanged(int percentage){ model.setCoolPointsPercentage(percentage); }
    @Override public void onCoolingChanged(int cooling){ model.setCooling(cooling); }
}
