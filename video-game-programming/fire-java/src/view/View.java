package view;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.image.BufferedImage;

import javax.swing.Box;
import javax.swing.BorderFactory;
import javax.swing.BoxLayout;
import javax.swing.JButton;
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

    // Panel de control. Los valores iniciales no se ponen aquí: llegan con showValues()
    private final JSlider sparksSlider = new JSlider(0, 100);
    private final JLabel sparksLabel = new JLabel();
    private final JSlider coolPointsSlider = new JSlider(0, 100);
    private final JLabel coolPointsLabel = new JLabel();
    private final JSlider coolingSlider = new JSlider(0, 10);
    private final JLabel coolingLabel = new JLabel();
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

        panel.add(sparksLabel);
        panel.add(sparksSlider);
        panel.add(coolPointsLabel);
        panel.add(coolPointsSlider);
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


    // Pone los sliders con los valores del modelo y actualiza los textos
    @Override
    public void showValues(int sparksPercentage, int coolPointsPercentage, int cooling){
        sparksSlider.setValue(sparksPercentage);
        coolPointsSlider.setValue(coolPointsPercentage);
        coolingSlider.setValue(cooling);
        refreshLabels();
    }

    private void refreshLabels() {
        sparksLabel.setText("Sparks: " + sparksSlider.getValue() + "%");
        coolPointsLabel.setText("Cool points: " + coolPointsSlider.getValue() + "%");
        coolingLabel.setText("Cooling: " + coolingSlider.getValue());
    }

    // Listeners: los ejecuta el hilo de eventos de Swing (EDT) cuando el usuario toca un control
    @Override
    public void setPresenter(IPresenter presenter){
        this.presenter = presenter;

        sparksSlider.addChangeListener(e -> {
            refreshLabels();
            presenter.onSparksChanged(sparksSlider.getValue());
        });
        coolPointsSlider.addChangeListener(e -> {
            refreshLabels();
            presenter.onCoolPointsChanged(coolPointsSlider.getValue());
        });
        coolingSlider.addChangeListener(e -> {
            refreshLabels();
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
