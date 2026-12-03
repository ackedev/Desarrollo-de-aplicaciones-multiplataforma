package producerconsumer.View;

import producerconsumer.Presenter.IPresenter;

public interface IView {
    void setPresenter(IPresenter presenter);
    void show();
    Settings getSettings();
    void showResources(String[][] rows);
    void showWaiting(int waitingProducers, int waitingConsumers);
    void log(String text);
    void showError(String message);
}
