package producerconsumer.Model;

import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicIntegerArray;

// Shared warehouse: one stock counter per resource type.
public class Resource {
    private static final int POLL_MS = 10; // how often the "sleep" mode checks again

    private final Config config;
    private final java.util.function.Consumer<String> logger;

    private final AtomicIntegerArray stock;
    private final AtomicIntegerArray produced; // total produced per type
    private final AtomicIntegerArray consumed; // total consumed per type
    private final AtomicInteger waitingProducers = new AtomicInteger();
    private final AtomicInteger waitingConsumers = new AtomicInteger();

    private volatile boolean producing = true;
    private volatile boolean consuming = true;

    public Resource(Config config, java.util.function.Consumer<String> logger) {
        this.config = config;
        this.logger = logger;
        this.stock = new AtomicIntegerArray(config.types());
        this.produced = new AtomicIntegerArray(config.types());
        this.consumed = new AtomicIntegerArray(config.types());
    }

    public void produce(int type) throws InterruptedException { move(type, +1); }
    public void consume(int type) throws InterruptedException { move(type, -1); }

    // delta = +1 produce, -1 consume. Three ways to do it depending on the control panel.
    private void move(int type, int delta) throws InterruptedException {
        if (config.synchronize() && config.waitNotify()) {
            moveWaitNotify(type, delta);
        } else {
            moveSleep(type, delta, config.synchronize());
        }
    }

    // Synchronized + wait/notifyAll: the thread blocks (in the queue) until it can act.
    private synchronized void moveWaitNotify(int type, int delta) throws InterruptedException {
        while (!canMove(type, delta)) {
            waiting(delta).incrementAndGet();
            try {
                wait(); // releases the lock while blocked
            } finally {
                waiting(delta).decrementAndGet();
            }
        }
        change(type, delta);
        notifyAll(); // wake up the ones that were waiting
    }

    // Sleep mode: check, and if it cannot act, sleep a bit and check again (active wait).
    // With lock = false there is NO synchronization: race conditions can appear.
    private void moveSleep(int type, int delta, boolean lock) throws InterruptedException {
        boolean isWaiting = false;
        try {
            while (!tryMove(type, delta, lock)) {
                if (!isWaiting) {
                    waiting(delta).incrementAndGet();
                    isWaiting = true;
                }
                Thread.sleep(POLL_MS); // never sleep while holding the lock
            }
        } finally {
            if (isWaiting) {
                waiting(delta).decrementAndGet();
            }
        }
    }

    private boolean tryMove(int type, int delta, boolean lock) {
        if (lock) {
            synchronized (this) {
                return tryMoveNow(type, delta);
            }
        }
        return tryMoveNow(type, delta);
    }

    private boolean tryMoveNow(int type, int delta) {
        if (!canMove(type, delta)) {
            return false;
        }
        change(type, delta);
        return true;
    }

    // Stock control: producers cannot pass the max, consumers cannot go below the min.
    private boolean canMove(int type, int delta) {
        if (!config.stockControl()) {
            return true;
        }
        int next = stock.get(type) + delta;
        return delta > 0 ? next <= config.maxStock() : next >= config.minStock();
    }

    // Read, calculate, write: three steps, so without synchronized an update can be lost.
    private void change(int type, int delta) {
        int value = stock.get(type);
        Thread.yield(); // makes the race condition easier to see when not synchronized
        stock.set(type, value + delta);
        if (delta > 0) {
            produced.incrementAndGet(type);
        } else {
            consumed.incrementAndGet(type);
        }
        log(Thread.currentThread().getName() + (delta > 0 ? " produces R" : " consumes R") + (type + 1));
    }

    private AtomicInteger waiting(int delta) { return delta > 0 ? waitingProducers : waitingConsumers; }

    public void log(String text) { logger.accept(text); }

    public void setProducing(boolean producing) { this.producing = producing; }
    public void setConsuming(boolean consuming) { this.consuming = consuming; }
    public boolean isProducing() { return producing; }
    public boolean isConsuming() { return consuming; }

    public int getTypeCount() { return config.types(); }
    public int getWaitingProducers() { return waitingProducers.get(); }
    public int getWaitingConsumers() { return waitingConsumers.get(); }

    // {stock, produced, consumed} read together (with the lock) so the three numbers match.
    public synchronized int[] getSnapshot(int type) {
        return new int[] { stock.get(type), produced.get(type), consumed.get(type) };
    }
}
