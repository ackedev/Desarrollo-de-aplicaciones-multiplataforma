package producerconsumer;

import javax.swing.SwingUtilities;

import producerconsumer.Model.IModel;
import producerconsumer.Model.Model;
import producerconsumer.Presenter.IPresenter;
import producerconsumer.Presenter.Presenter;
import producerconsumer.View.IView;
import producerconsumer.View.View;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            IModel model = new Model();
            IView view = new View();
            IPresenter presenter = new Presenter(model, view);
            presenter.start();
        });
    }
}
