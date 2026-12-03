package producerconsumer.Model;

public class Consumer implements Runnable {
    private final Resource resource;
    private final int type;
    private final Config config;

    public Consumer(Resource resource, int type, Config config) {
        this.resource = resource;
        this.type = type;
        this.config = config;
    }

    @Override
    public void run() {
        try {
            int total = config.consumeTotal(); // -1 = unlimited
            int done = 0;
            while (total < 0 || done < total) {
                Thread.sleep(config.consumeTime());
                if (resource.isConsuming()) {
                    resource.consume(type);
                    done++;
                }
            }
            resource.log(Thread.currentThread().getName() + " finished (" + done + " units)");
        } catch (InterruptedException e) {
            // stop() interrupted us: just finish
        }
    }
}
