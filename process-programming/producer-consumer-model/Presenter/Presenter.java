package producerconsumer.Presenter;

import javax.swing.SwingUtilities;
import javax.swing.Timer;

import producerconsumer.Model.Config;
import producerconsumer.Model.IModel;
import producerconsumer.View.IView;
import producerconsumer.View.Settings;

public class Presenter implements IPresenter {
    private final IModel model;
    private final IView view;

    public Presenter(IModel model, IView view) {
        this.model = model;
        this.view = view;
        view.setPresenter(this);
    }

    @Override
    public void start() {
        // Threads call the logger, so the text is sent to the Swing thread.
        model.setLogger(text -> SwingUtilities.invokeLater(() -> view.log(text)));
        // Refresh the screen 5 times per second (runs in the Swing thread).
        new Timer(200, e -> refresh()).start();
        view.show();
    }

    private void refresh() {
        int types = model.getTypeCount();
        String[][] rows = new String[types][];
        for (int i = 0; i < types; i++) {
            int[] data = model.getSnapshot(i); // {stock, produced, consumed}
            int expected = data[1] - data[2];  // produced - consumed
            rows[i] = new String[] { "R" + (i + 1), "" + data[0], "" + data[1], "" + data[2],
                    "" + expected, data[0] == expected ? "yes" : "NO" };
        }
        view.showResources(rows);
        view.showWaiting(model.getWaitingProducers(), model.getWaitingConsumers());
    }

    @Override
    public void onStart() {
        Settings s = view.getSettings();
        String error = validate(s);
        if (error != null) {
            view.showError(error);
            return;
        }
        // wait/notify only works with synchronized (wait() needs the lock)
        boolean waitNotify = s.waitNotify() && s.synchronize();
        model.start(new Config(s.producers(), s.consumers(), s.types(),
                s.produceMinMs(), s.produceMaxMs(), s.consumeMinMs(), s.consumeMaxMs(),
                s.produceUnlimited(), s.produceMinUnits(), s.produceMaxUnits(),
                s.consumeUnlimited(), s.consumeMinUnits(), s.consumeMaxUnits(),
                s.stockControl(), waitNotify, s.minStock(), s.maxStock(),
                s.synchronize(), s.produceVariable(), s.consumeVariable()));
    }

    // Returns the error message, or null if everything is fine.
    private String validate(Settings s) {
        if (s.produceMinMs() > s.produceMaxMs()) return "Produce time: min is bigger than max";
        if (s.consumeMinMs() > s.consumeMaxMs()) return "Consume time: min is bigger than max";
        if (!s.produceUnlimited() && s.produceMinUnits() > s.produceMaxUnits()) return "Resources to produce: min is bigger than max";
        if (!s.consumeUnlimited() && s.consumeMinUnits() > s.consumeMaxUnits()) return "Resources to consume: min is bigger than max";
        if (s.stockControl() && s.minStock() > s.maxStock()) return "Stock limit: min is bigger than max";
        if (s.stockControl() && s.maxStock() < 1) return "Stock limit: max must be at least 1";
        return null;
    }

    @Override public void onStop() { model.stop(); }
    @Override public void onProducingChanged(boolean producing) { model.setProducing(producing); }
    @Override public void onConsumingChanged(boolean consuming) { model.setConsuming(consuming); }
}
