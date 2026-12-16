package view;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.image.BufferedImage;

import javax.swing.Box;
import javax.swing.BorderFactory;
import javax.swing.BoxLayout;
import javax.swing.JButton;
import javax.swing.JComboBox;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JSlider;
import javax.swing.plaf.basic.BasicButtonUI;
import javax.swing.plaf.basic.BasicComboBoxUI;
import javax.swing.plaf.basic.BasicSliderUI;

import presenter.IPresenter;


public class View implements IView, Runnable {
    private final int FRAME_MS = 10;

    // Modo oscuro. El cuadro del fuego no usa estos colores (es blanco, ver Viewer)
    private static final Color DARK_BG = new Color(30, 30, 30);
    private static final Color DARK_TEXT = new Color(230, 230, 230);
    private static final Color BUTTON_BG = new Color(60, 60, 60);

    private IPresenter presenter;
    private final JFrame frame;
    private final Viewer viewer;

    // Panel de control. El color "Red" es null: el modelo usa la paleta original
    private final String[] colorNames = { "Red", "Blue", "Green", "Purple", "White" };
    private final Color[] colors = { null, new Color(30, 120, 255), new Color(40, 220, 80),
            new Color(170, 60, 255), new Color(200, 200, 200) };
    private final JComboBox<String> colorBox = new JComboBox<>(colorNames);
    private final JSlider powerSlider = new JSlider(0, 100, 40);
    private final JLabel powerLabel = new JLabel("Power: 40%");
    private final JButton startButton = new JButton("Start");
    private final JButton stopButton = new JButton("Stop");
    private final JButton extinguishButton = new JButton("Extinguish");

    public View() {
        viewer = new Viewer ();

        frame = new JFrame("Fire Animation");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.getContentPane().setBackground(DARK_BG);
        frame.add(viewer, BorderLayout.CENTER); // Añadimos viewer a la ventana principal
        frame.add(createControlPanel(), BorderLayout.EAST);
        startButton.setEnabled(false);   // arranca en marcha
    }

    private JPanel createControlPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBorder(BorderFactory.createEmptyBorder(8, 8, 8, 8));
        panel.setBackground(DARK_BG);

        JPanel buttons = new JPanel();
        buttons.setBackground(DARK_BG);
        buttons.add(startButton);
        buttons.add(stopButton);
        buttons.add(extinguishButton);

        JLabel colorLabel = new JLabel("Color:");
        colorLabel.setForeground(DARK_TEXT);
        powerLabel.setForeground(DARK_TEXT);
        // En macOS el aspecto nativo ignora los colores: usamos el UI básico para que se vean
        powerSlider.setUI(new BasicSliderUI(powerSlider));
        powerSlider.setBackground(DARK_BG);
        colorBox.setUI(new BasicComboBoxUI());
        colorBox.setBackground(BUTTON_BG);
        colorBox.setForeground(DARK_TEXT);
        for (JButton b : new JButton[] { startButton, stopButton, extinguishButton }) {
            b.setUI(new BasicButtonUI());
            b.setBackground(BUTTON_BG);
            b.setForeground(DARK_TEXT);
            b.setOpaque(true);
        }

        panel.add(colorLabel);
        panel.add(colorBox);
        panel.add(Box.createVerticalStrut(12));
        panel.add(powerLabel);
        panel.add(powerSlider);
        panel.add(Box.createVerticalStrut(12));
        panel.add(buttons);
        return panel;
    }


    @Override
    public void setPresenter(IPresenter presenter){
        this.presenter = presenter;

        colorBox.addActionListener(e -> presenter.onColorChanged(colors[colorBox.getSelectedIndex()]));
        powerSlider.addChangeListener(e -> {
            powerLabel.setText("Power: " + powerSlider.getValue() + "%");
            presenter.onPowerChanged(powerSlider.getValue());
        });
        startButton.addActionListener(e -> {
            presenter.onStart();
            startButton.setEnabled(false);
            stopButton.setEnabled(true);
        });
        stopButton.addActionListener(e -> {
            presenter.onStop();
            startButton.setEnabled(true);
            stopButton.setEnabled(false);
        });
        // Para la animación y borra el fuego que queda en pantalla
        extinguishButton.addActionListener(e -> {
            presenter.onExtinguish();
            startButton.setEnabled(true);
            stopButton.setEnabled(false);
        });
    }

    @Override
    public void start(){
        // Window size:
        BufferedImage first = presenter.getImage();


        viewer.setPreferredSize(new Dimension(first.getWidth(), first.getHeight()));
        viewer.setImage(first); //Use first to set window

        //Frame - Ventana principal
        frame.pack();
        frame.setVisible(true);

        //Thread - start to render
        Thread thread = new Thread(this, "View-Fire");
        thread.setDaemon(true);
        thread.start();
    }

    @Override
    public void run(){
        while(true){
            viewer.setImage(presenter.getImage());

            try{
                Thread.sleep(FRAME_MS);

            } catch (InterruptedException e){
                return;
            }
        }
    }
}
