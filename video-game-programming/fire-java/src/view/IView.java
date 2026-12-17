package view;

import presenter.IPresenter;

public interface IView {
    void setPresenter(IPresenter presenter);
    void showValues(int sparksPercentage, int coolPointsPercentage, int cooling);
    void start();


}
