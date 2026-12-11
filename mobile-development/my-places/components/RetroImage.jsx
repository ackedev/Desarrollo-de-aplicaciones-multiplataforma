import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { colors } from '../constants/colors';
import { carregarImatgeSkia, componentCarregat } from './carregarSkia';

// Foto con filtro retro (pixelado + dithering + paleta de la app).
// El dibujo con Skia está en ImatgeSkia.jsx; aquí solo esperamos a que esté
// disponible. Si Skia no se puede cargar, enseñamos la foto normal.
export default function RetroImage({ uri, height = 160, pixel = 4, mode = 'paleta', style }) {
  const [amplada, setAmplada] = useState(0);
  // 'carregant' → esperando a Skia · 'llest' → filtro retro · 'error' → foto normal
  const [ImatgeSkia, setImatgeSkia] = useState(() => componentCarregat());
  const [error, setError] = useState(false);
  const estat = error ? 'error' : ImatgeSkia ? 'llest' : 'carregant';

  useEffect(() => {
    if (ImatgeSkia) return;
    let actiu = true;
    carregarImatgeSkia()
      .then((component) => { if (actiu) setImatgeSkia(() => component); })
      .catch(() => { if (actiu) setError(true); });
    return () => { actiu = false; };
  }, [ImatgeSkia]);

  return (
    <View
      style={[styles.marc, { height }, style]}
      onLayout={(e) => setAmplada(e.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {!amplada || estat === 'carregant' ? <View style={styles.placeholder} /> : null}
      {amplada && estat === 'llest' ? (
        <ImatgeSkia uri={uri} amplada={amplada} height={height} pixel={pixel} mode={mode} />
      ) : null}
      {estat === 'error' ? <Image source={{ uri }} style={{ width: '100%', height }} resizeMode="cover" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  marc: { width: '100%', overflow: 'hidden', backgroundColor: colors.paperDark },
  placeholder: { flex: 1, backgroundColor: colors.paperDark },
});
