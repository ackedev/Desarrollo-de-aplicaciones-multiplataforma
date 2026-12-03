package producerconsumer.Model;

public class Producer implements Runnable {
    private final Resource resource;
    private final int type;
    private final Config config;

    public Producer(Resource resource, int type, Config config) {
        this.resource = resource;
        this.type = type;
        this.config = config;
    }

    @Override
    public void run() {
        try {
            int total = config.produceTotal(); // -1 = unlimited
            int done = 0;
            while (total < 0 || done < total) {
                Thread.sleep(config.produceTime()); // simulates the work
                if (resource.isProducing()) {
                    resource.produce(type);
                    done++;
                }
            }
            resource.log(Thread.currentThread().getName() + " finished (" + done + " units)");
        } catch (InterruptedException e) {
            // stop() interrupted us: just finish
        }
    }
}
