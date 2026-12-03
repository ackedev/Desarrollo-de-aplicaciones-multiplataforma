package producerconsumer.Model;

import java.util.concurrent.ThreadLocalRandom;

// All the values chosen in the control panel. It is a record: immutable, so the threads can read it safely.
public record Config(
        int producers, int consumers, int types,
        int produceMinMs, int produceMaxMs,
        int consumeMinMs, int consumeMaxMs,
        boolean produceUnlimited, int produceMinUnits, int produceMaxUnits,
        boolean consumeUnlimited, int consumeMinUnits, int consumeMaxUnits,
        boolean stockControl, boolean waitNotify, int minStock, int maxStock,
        boolean synchronize,
        boolean produceVariable, boolean consumeVariable) {

    // Time to sleep: fixed -> always the minimum; variable -> random between min and max.
    public int produceTime() { return pick(produceVariable, produceMinMs, produceMaxMs); }
    public int consumeTime() { return pick(consumeVariable, consumeMinMs, consumeMaxMs); }

    // Total units a thread will move before finishing; -1 means unlimited.
    public int produceTotal() { return produceUnlimited ? -1 : pick(true, produceMinUnits, produceMaxUnits); }
    public int consumeTotal() { return consumeUnlimited ? -1 : pick(true, consumeMinUnits, consumeMaxUnits); }

    private static int pick(boolean variable, int min, int max) {
        return variable ? ThreadLocalRandom.current().nextInt(min, max + 1) : min;
    }
}
