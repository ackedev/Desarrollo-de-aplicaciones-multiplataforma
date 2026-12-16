package presenter;

import java.awt.Color;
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
    @Override public void onPowerChanged(int percentage){ model.setPower(percentage); }
    @Override public void onCoolPointsChanged(int percentage){ model.setCoolPoints(percentage); }
    @Override public void onCoolingChanged(int cooling){ model.setCooling(cooling); }
    @Override public void onColorChanged(Color color){ model.setColor(color); }
}
