package producerconsumer.View;

// What the user typed in the control panel. The View only knows this DTO, never the Model classes.
public record Settings(
        int producers, int consumers, int types,
        int produceMinMs, int produceMaxMs,
        int consumeMinMs, int consumeMaxMs,
        boolean produceUnlimited, int produceMinUnits, int produceMaxUnits,
        boolean consumeUnlimited, int consumeMinUnits, int consumeMaxUnits,
        boolean stockControl, boolean waitNotify, int minStock, int maxStock,
        boolean synchronize,
        boolean produceVariable, boolean consumeVariable) {
}
