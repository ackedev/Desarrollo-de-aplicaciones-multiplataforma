package src.view;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Graphics;

import javax.swing.JButton;
import javax.swing.JComboBox;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JSpinner;
import javax.swing.SpinnerNumberModel;

import src.model.SpriteDTO;
import src.presenter.IPresenter;

// La View solo pinta y avisa al Presenter. No sabe nada de frames ni de hojas.
public class View implements IView {
    private IPresenter presenter;
    private final JFrame frame;
    private final SpritePanel panel = new SpritePanel();

    private final JComboBox<String> spriteBox = new JComboBox<>();
    private final JSpinner countSpinner = new JSpinner(new SpinnerNumberModel(1, 1, 50, 1));
    private final JSpinner fpsSpinner = new JSpinner(new SpinnerNumberModel(10, 1, 60, 1));
    private final JButton startButton = new JButton("Start");
    private final JButton stopButton = new JButton("Stop");

    public View() {
        frame = new JFrame("Sprite Animation");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel controls = new JPanel(new FlowLayout());
        controls.add(new JLabel("Sprite:"));
        controls.add(spriteBox);
        controls.add(new JLabel("Copias:"));
        controls.add(countSpinner);
        controls.add(new JLabel("FPS:"));
        controls.add(fpsSpinner);
        controls.add(startButton);
        controls.add(stopButton);

        frame.add(controls, BorderLayout.NORTH);
        frame.add(panel, BorderLayout.CENTER);
    }

    @Override
    public void setPresenter(IPresenter presenter) {
        this.presenter = presenter;
    }

    @Override
    public void start() {
        for (String name : presenter.getSpriteNames()) {
            spriteBox.addItem(name);
        }
        fpsSpinner.setValue(presenter.getFps());
        panel.setPreferredSize(new Dimension(presenter.getAreaWidth(), presenter.getAreaHeight()));
        stopButton.setEnabled(false);

        // Listeners: cada acción del usuario se la pasamos al Presenter
        spriteBox.addActionListener(e -> notifySelection());
        countSpinner.addChangeListener(e -> notifySelection());
        fpsSpinner.addChangeListener(e -> presenter.setFps((int) fpsSpinner.getValue()));
        startButton.addActionListener(e -> {
            presenter.startAnimation();
            startButton.setEnabled(false);
            stopButton.setEnabled(true);
        });
        stopButton.addActionListener(e -> {
            presenter.stopAnimation();
            startButton.setEnabled(true);
            stopButton.setEnabled(false);
        });

        frame.pack();
        frame.setVisible(true);
    }

    private void notifySelection() {
        presenter.selectSprite(spriteBox.getSelectedIndex(), (int) countSpinner.getValue());
    }

    @Override
    public void repaint() {
        panel.repaint(); // repaint() es seguro llamarlo desde otro hilo
    }

    // Panel donde se dibujan las copias
    private class SpritePanel extends JPanel {
        SpritePanel() {
            setBackground(Color.WHITE);
        }

        @Override
        protected void paintComponent(Graphics g) {
            super.paintComponent(g);
            for (SpriteDTO s : presenter.getSprites()) {
                g.drawImage(s.image(), s.x(), s.y(), null);
            }
        }
    }
}
