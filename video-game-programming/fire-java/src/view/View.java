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
import javax.swing.border.Border;
import javax.swing.plaf.basic.BasicButtonUI;

import presenter.IPresenter;


public class View implements IView, Runnable {
    private final int FRAME_MS = 10;

    // Panel de control en modo claro. El cuadro del fuego es blanco (ver Viewer)
    private static final Color BUTTON_BG = Color.WHITE;
    private static final Color BUTTON_TEXT = new Color(30, 30, 30);
    private static final Color BUTTON_BORDER = new Color(180, 180, 180);
    private static final Color ACTIVE_BORDER = new Color(0, 122, 255);

    private IPresenter presenter;
    private final JFrame frame;
    private final Viewer viewer;

    // Panel de control. El color "Red" es null: el modelo usa la paleta original
    private final String[] colorNames = { "Red", "Blue", "Green", "Purple", "White" };
    private final Color[] colors = { null, new Color(30, 120, 255), new Color(40, 220, 80),
            new Color(170, 60, 255), new Color(200, 200, 200) };
    private final JComboBox<String> colorBox = new JComboBox<>(colorNames);
    private final JSlider powerSlider = new JSlider(0, 100, 40);
    // Hot points = chispas de la base (antes "Power")
    private final JLabel powerLabel = new JLabel("Hot points: 40%");
    private final JSlider coolSlider = new JSlider(0, 100, 30);
    private final JLabel coolLabel = new JLabel("Cold points: 30%");
    private final JSlider coolingSlider = new JSlider(0, 10, 1);
    private final JLabel coolingLabel = new JLabel("Enfriamiento: 1");
    private final JButton startButton = new JButton("Start");
    private final JButton stopButton = new JButton("Stop");

    public View() {
        viewer = new Viewer ();

        frame = new JFrame("Fire Animation");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.add(viewer, BorderLayout.CENTER); // Añadimos viewer a la ventana principal
        frame.add(createControlPanel(), BorderLayout.EAST);
        setActiveButton(true);   // arranca en marcha
    }

    private JPanel createControlPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBorder(BorderFactory.createEmptyBorder(8, 8, 8, 8));

        styleButton(startButton);
        styleButton(stopButton);

        JPanel buttons = new JPanel();
        buttons.add(startButton);
        buttons.add(stopButton);

        panel.add(new JLabel("Color:"));
        panel.add(colorBox);
        panel.add(Box.createVerticalStrut(12));
        panel.add(powerLabel);
        panel.add(powerSlider);
        panel.add(coolLabel);
        panel.add(coolSlider);
        panel.add(coolingLabel);
        panel.add(coolingSlider);
        panel.add(Box.createVerticalStrut(12));
        panel.add(buttons);
        return panel;
    }

    // El UI básico respeta los colores (en macOS el nativo los ignora)
    private void styleButton(JButton button) {
        button.setUI(new BasicButtonUI());
        button.setBackground(BUTTON_BG);
        button.setForeground(BUTTON_TEXT);
        button.setOpaque(true);
        button.setFocusPainted(false);
    }

    // Marca con borde azul el botón del estado actual (Start si está en marcha, Stop si no)
    private void setActiveButton(boolean running) {
        startButton.setBorder(buttonBorder(running));
        stopButton.setBorder(buttonBorder(!running));
    }

    private Border buttonBorder(boolean active) {
        Color line = active ? ACTIVE_BORDER : BUTTON_BORDER;
        return BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(line, 1),
                BorderFactory.createEmptyBorder(6, 14, 6, 14));
    }


    @Override
    public void setPresenter(IPresenter presenter){
        this.presenter = presenter;

        colorBox.addActionListener(e -> presenter.onColorChanged(colors[colorBox.getSelectedIndex()]));
        powerSlider.addChangeListener(e -> {
            powerLabel.setText("Hot points: " + powerSlider.getValue() + "%");
            presenter.onPowerChanged(powerSlider.getValue());
        });
        coolSlider.addChangeListener(e -> {
            coolLabel.setText("Cold points: " + coolSlider.getValue() + "%");
            presenter.onCoolPointsChanged(coolSlider.getValue());
        });
        coolingSlider.addChangeListener(e -> {
            coolingLabel.setText("Enfriamiento: " + coolingSlider.getValue());
            presenter.onCoolingChanged(coolingSlider.getValue());
        });
        startButton.addActionListener(e -> {
            presenter.onStart();
            setActiveButton(true);
        });
        stopButton.addActionListener(e -> {
            presenter.onStop();
            setActiveButton(false);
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
