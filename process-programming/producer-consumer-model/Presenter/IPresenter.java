package producerconsumer.Presenter;

public interface IPresenter {
    void start();
    void onStart();
    void onStop();
    void onProducingChanged(boolean producing);
    void onConsumingChanged(boolean consuming);
}
