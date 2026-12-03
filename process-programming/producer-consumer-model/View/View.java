package producerconsumer.View;

import java.awt.BorderLayout;
import java.awt.FlowLayout;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.GridLayout;
import java.awt.Insets;

import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JComboBox;
import javax.swing.JComponent;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JSpinner;
import javax.swing.JTable;
import javax.swing.JTextArea;
import javax.swing.JToggleButton;
import javax.swing.SpinnerNumberModel;
import javax.swing.table.DefaultTableModel;

import producerconsumer.Presenter.IPresenter;

public class View implements IView {
    private static final int MAX_LOG_LINES = 300;

    private final JFrame frame = new JFrame("Producer / Consumer");

    // Control panel
    private final JSpinner producers = spinner(2, 1, 20, 1);
    private final JSpinner consumers = spinner(2, 1, 20, 1);
    private final JSpinner types = spinner(3, 1, 10, 1);
    private final JSpinner produceMinMs = spinner(300, 0, 10000, 50);
    private final JSpinner produceMaxMs = spinner(1000, 0, 10000, 50);
    private final JSpinner consumeMinMs = spinner(300, 0, 10000, 50);
    private final JSpinner consumeMaxMs = spinner(1000, 0, 10000, 50);
    private final JCheckBox produceUnlimited = new JCheckBox("Unlimited", true);
    private final JSpinner produceMinUnits = spinner(10, 1, 100000, 1);
    private final JSpinner produceMaxUnits = spinner(20, 1, 100000, 1);
    private final JCheckBox consumeUnlimited = new JCheckBox("Unlimited", true);
    private final JSpinner consumeMinUnits = spinner(10, 1, 100000, 1);
    private final JSpinner consumeMaxUnits = spinner(20, 1, 100000, 1);
    private final JCheckBox stockControl = new JCheckBox("Yes", true);
    private final JComboBox<String> stockType = new JComboBox<>(new String[] { "wait/notifyAll", "sleep" });
    private final JSpinner minStock = spinner(0, 0, 1000, 1);
    private final JSpinner maxStock = spinner(5, 1, 1000, 1);
    private final JCheckBox synchronize = new JCheckBox("Yes", true);
    private final JComboBox<String> produceKind = new JComboBox<>(new String[] { "variable", "fixed" });
    private final JComboBox<String> consumeKind = new JComboBox<>(new String[] { "variable", "fixed" });

    private final JButton startButton = new JButton("Start");
    private final JButton stopButton = new JButton("Stop");
    private final JToggleButton producingButton = new JToggleButton("Producing", true);
    private final JToggleButton consumingButton = new JToggleButton("Consuming", true);
    private final JLabel waitingLabel = new JLabel("Waiting in queue -> producers: 0    consumers: 0");
    private final DefaultTableModel tableModel = new DefaultTableModel(
            new String[] { "Type", "Stock", "Produced", "Consumed", "Expected", "OK" }, 0) {
        @Override
        public boolean isCellEditable(int row, int column) { return false; }
    };
    private final JTextArea logArea = new JTextArea(8, 40);

    private int row = 0; // current row of the control panel

    public View() {
        JPanel panel = new JPanel(new GridBagLayout());
        addRow(panel, "Producers:", producers);
        addRow(panel, "Consumers:", consumers);
        addRow(panel, "Resource types:", types);
        addRow(panel, "Produce time (ms):", range(produceMinMs, produceMaxMs));
        addRow(panel, "Consume time (ms):", range(consumeMinMs, consumeMaxMs));
        addRow(panel, "Resources to produce:", range(produceUnlimited, produceMinUnits, produceMaxUnits));
        addRow(panel, "Resources to consume:", range(consumeUnlimited, consumeMinUnits, consumeMaxUnits));
        addRow(panel, "Stock control:", stockControl);
        addRow(panel, "Stock control type:", stockType);
        addRow(panel, "Stock limit (min / max):", range(minStock, maxStock));
        addRow(panel, "Synchronized:", synchronize);
        addRow(panel, "Production type:", produceKind);
        addRow(panel, "Consumption type:", consumeKind);

        // Enable / disable the fields that do not make sense in each case
        produceUnlimited.addActionListener(e -> updateEnabled());
        consumeUnlimited.addActionListener(e -> updateEnabled());
        stockControl.addActionListener(e -> updateEnabled());
        synchronize.addActionListener(e -> updateEnabled());
        updateEnabled();

        JPanel buttons = new JPanel(new FlowLayout());
        buttons.add(startButton);
        buttons.add(stopButton);
        buttons.add(producingButton);
        buttons.add(consumingButton);

        JPanel south = new JPanel(new BorderLayout());
        south.add(waitingLabel, BorderLayout.NORTH);
        south.add(buttons, BorderLayout.SOUTH);

        logArea.setEditable(false);
        JTable table = new JTable(tableModel);
        JPanel center = new JPanel(new GridLayout(2, 1));
        center.add(new JScrollPane(table));
        center.add(new JScrollPane(logArea));

        frame.add(panel, BorderLayout.WEST);
        frame.add(center, BorderLayout.CENTER);
        frame.add(south, BorderLayout.SOUTH);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.pack();
    }

    private static JSpinner spinner(int value, int min, int max, int step) {
        return new JSpinner(new SpinnerNumberModel(value, min, max, step));
    }

    private void addRow(JPanel panel, String label, JComponent component) {
        GridBagConstraints c = new GridBagConstraints();
        c.gridy = row++;
        c.insets = new Insets(2, 6, 2, 6);
        c.anchor = GridBagConstraints.WEST;
        c.gridx = 0;
        panel.add(new JLabel(label), c);
        c.gridx = 1;
        panel.add(component, c);
    }

    private JPanel range(JComponent... parts) {
        JPanel p = new JPanel(new FlowLayout(FlowLayout.LEFT, 4, 0));
        for (int i = 0; i < parts.length; i++) {
            if (i > 0 && !(parts[i - 1] instanceof JCheckBox)) p.add(new JLabel("-"));
            p.add(parts[i]);
        }
        return p;
    }

    private void updateEnabled() {
        produceMinUnits.setEnabled(!produceUnlimited.isSelected());
        produceMaxUnits.setEnabled(!produceUnlimited.isSelected());
        consumeMinUnits.setEnabled(!consumeUnlimited.isSelected());
        consumeMaxUnits.setEnabled(!consumeUnlimited.isSelected());
        minStock.setEnabled(stockControl.isSelected());
        maxStock.setEnabled(stockControl.isSelected());
        // wait/notifyAll needs synchronized, so without it only "sleep" is possible
        if (!synchronize.isSelected()) stockType.setSelectedIndex(1);
        stockType.setEnabled(stockControl.isSelected() && synchronize.isSelected());
    }

    @Override
    public void setPresenter(IPresenter presenter) {
        startButton.addActionListener(e -> presenter.onStart());
        stopButton.addActionListener(e -> presenter.onStop());
        producingButton.addActionListener(e -> presenter.onProducingChanged(producingButton.isSelected()));
        consumingButton.addActionListener(e -> presenter.onConsumingChanged(consumingButton.isSelected()));
    }

    @Override public void show() { frame.setVisible(true); }

    @Override
    public Settings getSettings() {
        return new Settings(
                (int) producers.getValue(), (int) consumers.getValue(), (int) types.getValue(),
                (int) produceMinMs.getValue(), (int) produceMaxMs.getValue(),
                (int) consumeMinMs.getValue(), (int) consumeMaxMs.getValue(),
                produceUnlimited.isSelected(), (int) produceMinUnits.getValue(), (int) produceMaxUnits.getValue(),
                consumeUnlimited.isSelected(), (int) consumeMinUnits.getValue(), (int) consumeMaxUnits.getValue(),
                stockControl.isSelected(), stockType.getSelectedIndex() == 0,
                (int) minStock.getValue(), (int) maxStock.getValue(),
                synchronize.isSelected(),
                produceKind.getSelectedIndex() == 0, consumeKind.getSelectedIndex() == 0);
    }

    @Override
    public void showResources(String[][] rows) {
        tableModel.setRowCount(0);
        for (String[] r : rows) {
            tableModel.addRow(r);
        }
    }

    @Override
    public void showWaiting(int waitingProducers, int waitingConsumers) {
        waitingLabel.setText("Waiting in queue -> producers: " + waitingProducers
                + "    consumers: " + waitingConsumers);
    }

    @Override
    public void log(String text) {
        logArea.append(text + "\n");
        if (logArea.getLineCount() > MAX_LOG_LINES) { // keep the log short
            try {
                logArea.replaceRange("", 0, logArea.getLineEndOffset(0));
            } catch (javax.swing.text.BadLocationException e) {
                // nothing to remove
            }
        }
        logArea.setCaretPosition(logArea.getDocument().getLength()); // auto-scroll
    }

    @Override
    public void showError(String message) {
        JOptionPane.showMessageDialog(frame, message, "Invalid values", JOptionPane.WARNING_MESSAGE);
    }
}
