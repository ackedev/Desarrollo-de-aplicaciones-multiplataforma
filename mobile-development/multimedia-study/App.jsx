import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const TEXT_PERMIS = {
  granted: 'concedit',
  denied: 'denegat',
  undetermined: 'encara no demanat',
};

export default function App() {
  const [imatges, setImatges] = useState([]);
  const [missatge, setMissatge] = useState('');
  const [permisCamera, setPermisCamera] = useState('undetermined');
  const [permisGaleria, setPermisGaleria] = useState('undetermined');

  useEffect(() => {
    (async () => {
      const camera = await ImagePicker.getCameraPermissionsAsync();
      const galeria = await ImagePicker.getMediaLibraryPermissionsAsync();
      setPermisCamera(camera.status);
      setPermisGaleria(galeria.status);
    })();
  }, []);

  function mostrarResultat(resultat) {
    if (resultat.canceled || !resultat.assets?.[0]) {
      setImatges([]);
      setMissatge('Cap imatge seleccionada');
      return;
    }
    setImatges(resultat.assets);
    setMissatge('');
  }

  async function triarDeGaleria() {
    const permis = await ImagePicker.requestMediaLibraryPermissionsAsync();
    setPermisGaleria(permis.status);

    if (!permis.granted) {
      setImatges([]);
      setMissatge('Permís denegat: sense accés a la galeria.');
      Alert.alert('Permís denegat', 'Sense accés a la galeria.');
      return;
    }

    try {
      const resultat = await ImagePicker.launchImageLibraryAsync({
        allowsMultipleSelection: true,
        selectionLimit: 3,
        mediaTypes: ['images'],
        quality: 1
      });
      mostrarResultat(resultat);
    } catch (error) {
      setMissatge(`Error de galeria: ${error.message}`);
    }
  }

  async function ferFoto() {
    const permis = await ImagePicker.requestCameraPermissionsAsync();
    setPermisCamera(permis.status);

    if (!permis.granted) {
      setImatges([]);
      setMissatge('Permís denegat: activa la càmera a Configuració.');
      Alert.alert('Activa la càmera');
      return;
    }

    try {
      const resultat = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      mostrarResultat(resultat);
    } catch (error) {
      setImatges([]);
      setMissatge(`Error de càmera: ${error.message}`);
      Alert.alert('Error de càmera', error.message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Selecciona una imagen</Text>
      <Text style={styles.permisos}>
        Càmera: {TEXT_PERMIS[permisCamera] ?? permisCamera} · Galeria:{' '}
        {TEXT_PERMIS[permisGaleria] ?? permisGaleria}
      </Text>
      <Pressable accessibilityRole="button" onPress={triarDeGaleria} style={styles.boton}>
        <Text style={styles.textoBoton}>Abrir galería</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={ferFoto} style={styles.boton}>
        <Text style={styles.textoBoton}>Hacer foto</Text>
      </Pressable>
      {imatges.length > 0 ? (
        <View style={styles.filaImatges}>
          {imatges.map((imatge) => (
            <View key={imatge.uri} style={styles.targeta}>
              <Image source={{ uri: imatge.uri }} style={styles.imagen} />
              <View style={styles.fitxa}>
                <Text style={styles.fila}>{imatge.width} × {imatge.height} px</Text>
                <Text style={styles.fila}>{imatge.mimeType ?? 'desconegut'}</Text>
                <Text style={styles.fila}>
                  {((imatge.width * imatge.height) / 1_000_000).toFixed(2)} MP
                </Text>
              </View>
            </View>
          ))}
        </View>
      ) : (
        missatge !== '' && <Text style={styles.missatge}>{missatge}</Text>
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
  },
  titulo: { fontSize: 24, fontWeight: '700' },
  permisos: { fontSize: 13, color: '#555' },
  boton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: '#234c3b',
  },
  textoBoton: { color: '#fff', fontSize: 16, fontWeight: '600' },
  filaImatges: { flexDirection: 'row', alignSelf: 'stretch', gap: 8 },
  targeta: { flex: 1, gap: 6 },
  imagen: { width: '100%', aspectRatio: 1, borderRadius: 8 },
  fitxa: { padding: 6, borderRadius: 8, backgroundColor: '#eef3f0' },
  fila: { fontSize: 11, color: '#234c3b' },
  missatge: { fontSize: 16, color: '#a33', textAlign: 'center' },
});
