import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Canvas, Fill, ImageShader, Shader, Skia, useImage } from '@shopify/react-native-skia';
import { colors, nativeDriver } from '../constants/colors';

// OJO: este archivo importa Skia. En web NO se puede importar hasta que
// CanvasKit esté cargado (ver carregarSkia.web.js), por eso RetroImage
// lo carga con import() dinámico en lugar de un import normal.

// Shader (programa que corre en la GPU, una vez por píxel de pantalla):
// 1. Pixelado: todos los píxeles de un bloque copian el color del centro.
// 2. Dithering Bayer 4x4: un patrón de ruido ordenado, como en las consolas
//    antiguas, que simula más colores de los que hay.
// 3. Color: o se cuantiza a la paleta de la app (modo 0) o se reduce cada
//    canal a 4 niveles (modo 1, para que las banderas sigan reconocibles).
const SKSL = `
uniform shader image;
uniform float pixel;
uniform float mode;
uniform float dither;
uniform float3 palette[10];

float bayer2(float2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(float2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }

half4 main(float2 xy) {
  float2 cell = floor(xy / pixel);
  float3 c = image.eval((cell + 0.5) * pixel).rgb;
  float3 col = c + (bayer4(cell) - 0.5) * dither;

  if (mode < 0.5) {
    float best = 100.0;
    float3 res = palette[0];
    for (int i = 0; i < 10; i++) {
      float3 d = (col - palette[i]) * float3(0.30, 0.59, 0.11);
      float dist = dot(d, d);
      if (dist < best) { best = dist; res = palette[i]; }
    }
    col = res;
  } else {
    col = floor(clamp(col, 0.0, 1.0) * 3.0 + 0.5) / 3.0;
  }
  return half4(half3(col), 1.0);
}`;

// Paleta "retro": los colores de la app + sombras intermedias.
const PALETA = [
  colors.ink, '#4A3B52', colors.muted, colors.paperDark, colors.card,
  colors.orange, colors.mustard, colors.teal, colors.berry, colors.sky,
].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));

let efecte = null;
function obtenirEfecte() {
  // Se compila una sola vez, la primera vez que se usa.
  if (!efecte) efecte = Skia.RuntimeEffect.Make(SKSL);
  return efecte;
}

// Parte que usa Skia: solo se monta cuando Skia ya está listo
// (useImage y RuntimeEffect fallarían en web sin CanvasKit).
export default function ImatgeSkia({ uri, amplada, height, pixel, mode }) {
  const imatge = useImage(uri);
  const aparicio = useRef(new Animated.Value(0)).current;
  const source = useMemo(obtenirEfecte, []);

  // Cuando la imagen está lista, entra con un pequeño "zoom" pixelado.
  useEffect(() => {
    if (!imatge) return;
    aparicio.setValue(0);
    Animated.spring(aparicio, { toValue: 1, speed: 14, bounciness: 8, useNativeDriver: nativeDriver }).start();
  }, [imatge, aparicio]);

  if (!imatge || !source) return <View style={styles.placeholder} />;

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: aparicio,
        transform: [{ scale: aparicio.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] }) }],
      }}
    >
      <Canvas style={{ width: amplada, height }}>
        <Fill>
          <Shader source={source} uniforms={{ pixel, mode: mode === 'paleta' ? 0 : 1, dither: mode === 'paleta' ? 0.22 : 0.06, palette: PALETA }}>
            <ImageShader image={imatge} fit="cover" rect={{ x: 0, y: 0, width: amplada, height }} />
          </Shader>
        </Fill>
      </Canvas>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  placeholder: { flex: 1, backgroundColor: colors.paperDark },
});
