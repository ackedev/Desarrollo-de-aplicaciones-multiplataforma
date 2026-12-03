package producerconsumer.Model;

public interface IModel {
    void start(Config config);
    void stop();
    void setProducing(boolean producing);
    void setConsuming(boolean consuming);
    void setLogger(java.util.function.Consumer<String> logger);
    int getTypeCount();
    int[] getSnapshot(int type); // {stock, produced, consumed}
    int getWaitingProducers();
    int getWaitingConsumers();
}
