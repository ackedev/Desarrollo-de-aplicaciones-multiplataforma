import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { consultarTemperatura } from '../services/tempsAPI';
import { colors, fonts, hardShadow, nativeDriver, springs } from '../constants/colors';
import { PlacesContext } from '../context/PlacesContext';
import RetroButton from './RetroButton';

// Color del "display" según la temperatura: frío → azul, templado → verde, calor → naranja.
function colorTemperatura(graus) {
  if (graus === null) return colors.paperDark;
  if (graus < 10) return colors.sky;
  if (graus < 22) return colors.teal;
  if (graus < 30) return colors.mustard;
  return colors.orange;
}

export default function CityCard({ lloc, mostrarEnllac = true }) {
  const { senseConnexio } = useContext(PlacesContext);
  const router = useRouter();
  const [temperatura, setTemperatura] = useState(null);
  const [error, setError] = useState('');
  const [intent, setIntent] = useState(0);
  const escala = useRef(new Animated.Value(1)).current;
  const aparicio = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let actiu = true;
    setTemperatura(null);
    setError('');
    if (senseConnexio) {
      setError('Sin conexión. La temperatura se actualizará cuando vuelva Internet.');
      return;
    }

    async function carregar() {
      try {
        const graus = await consultarTemperatura(lloc.latitude, lloc.longitude);
        if (actiu) setTemperatura(graus);
      } catch {
        if (actiu) setError('No se pudo actualizar la temperatura.');
      }
    }

    carregar();
    return () => { actiu = false; };
  }, [lloc.latitude, lloc.longitude, intent, senseConnexio]);

  // Cuando llega la temperatura, el número entra con un "pop".
  useEffect(() => {
    if (temperatura === null) return;
    aparicio.setValue(0);
    Animated.spring(aparicio, { toValue: 1, speed: 16, bounciness: 16, useNativeDriver: nativeDriver }).start();
  }, [temperatura, aparicio]);

  function animar(valor) {
    Animated.spring(escala, { toValue: valor, ...springs.pop, useNativeDriver: nativeDriver }).start();
  }

  const contingut = (
    <>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.name}>{lloc.nom}</Text>
          <Text style={styles.description}>{lloc.descripcio}</Text>
        </View>
        <View
          style={[styles.display, { backgroundColor: colorTemperatura(temperatura) }]}
          accessibilityLabel={temperatura !== null
            ? `${Math.round(temperatura)} grados Celsius`
            : error ? 'Temperatura no disponible' : 'Cargando temperatura'}
        >
          {temperatura !== null ? (
            <Animated.Text style={[styles.temperature, { transform: [{ scale: aparicio }] }]}>
              {Math.round(temperatura)}°
            </Animated.Text>
          ) : (
            <Text style={styles.temperature}>{error ? '--' : '··'}</Text>
          )}
        </View>
      </View>
      {error ? (
        <View style={{ gap: 10 }}>
          <Text accessibilityRole="alert" style={styles.description}>{error}</Text>
          <RetroButton small title="Reintentar" color={colors.card} disabled={senseConnexio} onPress={() => setIntent(intent + 1)} />
        </View>
      ) : null}
    </>
  );

  if (!mostrarEnllac) return <View style={styles.card}>{contingut}</View>;

  return (
    <Animated.View style={{ transform: [{ scale: escala }] }}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${lloc.nom}. Ver detalle`}
        onPress={() => router.push({ pathname: '/detall/[id]', params: { id: lloc.id } })}
        onPressIn={() => animar(0.96)}
        onPressOut={() => animar(1)}
        style={styles.card}
      >
        {contingut}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18, gap: 12, backgroundColor: colors.card,
    borderWidth: 3, borderColor: colors.ink, borderRadius: 8, ...hardShadow(5),
    marginRight: 5, marginBottom: 5,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  info: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.mono, fontSize: 30, lineHeight: 30, color: colors.ink },
  description: { fontFamily: fonts.mono, fontSize: 20, lineHeight: 22, color: colors.muted },
  display: {
    minWidth: 84, height: 64, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.ink, borderRadius: 6, paddingHorizontal: 8,
  },
  temperature: { fontFamily: fonts.mono, fontSize: 40, lineHeight: 44, color: colors.ink },
});
