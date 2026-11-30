import javax.swing.SwingUtilities;

import model.IModel;
import model.Model;
import presenter.IPresenter;
import presenter.Presenter;
import view.IView;
import view.View;

public class Main {
    public static void main (String[] args) {
        SwingUtilities.invokeLater(() -> {
                IModel IModel = new Model();
                IView IView = new View();
                IPresenter presenter = new Presenter (IModel, IView);

                //Ejecución total
                presenter.start();

        });
    }
}
