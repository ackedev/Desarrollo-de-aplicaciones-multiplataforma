package producerconsumer.Model;

import java.util.ArrayList;
import java.util.List;

public class Model implements IModel {
    private final List<Thread> threads = new ArrayList<>();
    private java.util.function.Consumer<String> logger = s -> {};
    private volatile Resource resource; // null until the first Start
    private boolean producing = true;
    private boolean consuming = true;

    @Override
    public void start(Config config) {
        stop(); // avoid duplicated threads if Start is pressed twice
        resource = new Resource(config, logger); // new empty warehouse each time
        resource.setProducing(producing);
        resource.setConsuming(consuming);

        // One thread per producer / consumer; types are assigned in turns.
        for (int i = 0; i < config.producers(); i++) {
            launch(new Producer(resource, i % config.types(), config), "Producer-" + (i + 1));
        }
        for (int i = 0; i < config.consumers(); i++) {
            launch(new Consumer(resource, i % config.types(), config), "Consumer-" + (i + 1));
        }
    }

    private void launch(Runnable task, String name) {
        Thread thread = new Thread(task, name);
        threads.add(thread);
        thread.start();
    }

    @Override
    public void stop() {
        for (Thread thread : threads) {
            thread.interrupt(); // also wakes up the ones blocked in wait() or sleep()
        }
        threads.clear();
    }

    @Override
    public void setProducing(boolean producing) {
        this.producing = producing;
        if (resource != null) resource.setProducing(producing);
    }

    @Override
    public void setConsuming(boolean consuming) {
        this.consuming = consuming;
        if (resource != null) resource.setConsuming(consuming);
    }

    @Override public void setLogger(java.util.function.Consumer<String> logger) { this.logger = logger; }
    @Override public int getTypeCount() { return resource == null ? 0 : resource.getTypeCount(); }
    @Override public int[] getSnapshot(int type) { return resource.getSnapshot(type); }
    @Override public int getWaitingProducers() { return resource == null ? 0 : resource.getWaitingProducers(); }
    @Override public int getWaitingConsumers() { return resource == null ? 0 : resource.getWaitingConsumers(); }
}
