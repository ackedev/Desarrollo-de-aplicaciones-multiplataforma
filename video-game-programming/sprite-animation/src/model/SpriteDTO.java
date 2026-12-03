package src.model;

import java.awt.image.BufferedImage;

// DTO = datos "de paso".
public record SpriteDTO(BufferedImage image, int x, int y) {
}
