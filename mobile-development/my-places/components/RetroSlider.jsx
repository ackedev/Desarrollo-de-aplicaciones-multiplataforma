import { useEffect, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, hardShadow, nativeDriver, springs } from '../constants/colors';

const BLOCS = 20; // la pista se dibuja como 20 "píxeles" grandes
const POLZE = 28; // tamaño del cuadrado que arrastras

// Escala no lineal: la mitad izquierda cubre de 1 a ~25 km. Así es fácil
// elegir distancias cortas con precisión y aún se puede llegar a 100 km.
function valorDesDe(fraccio, min, max) {
  const f = Math.min(Math.max(fraccio, 0), 1);
  return Math.round(min + (max - min) * f * f);
}

function fraccioDesDe(valor, min, max) {
  return Math.sqrt((valor - min) / (max - min));
}

// Slider hecho a mano con PanResponder (el sistema de gestos de React Native).
// `onChange` se llama al mover; `onSoltar` solo al soltar el dedo, que es
// cuando tiene sentido lanzar la búsqueda.
export default function RetroSlider({ valor, min = 1, max = 100, unitat = 'km', onChange, onSoltar, disabled = false }) {
  const [amplada, setAmplada] = useState(0);
  const [arrossegant, setArrossegant] = useState(false);
  const escala = useRef(new Animated.Value(1)).current;
  const inici = useRef(0);
  const actual = useRef(valor);
  // PanResponder se crea una sola vez: guardamos lo que cambia en refs.
  const estat = useRef({ amplada, min, max, onChange, onSoltar, disabled });
  estat.current = { amplada, min, max, onChange, onSoltar, disabled };
  actual.current = valor;

  useEffect(() => {
    Animated.spring(escala, { toValue: arrossegant ? 1.3 : 1, ...springs.pop, useNativeDriver: nativeDriver }).start();
  }, [arrossegant, escala]);

  function moure(x) {
    const { amplada: w, min: mn, max: mx, onChange: canvi } = estat.current;
    const util = w - POLZE;
    if (util <= 0) return;
    const nou = valorDesDe((x - POLZE / 2) / util, mn, mx);
    if (nou !== actual.current) {
      actual.current = nou;
      canvi?.(nou);
    }
  }

  const gestos = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !estat.current.disabled,
    onMoveShouldSetPanResponder: () => !estat.current.disabled,
    // Evita que el ScrollView de la pantalla nos "robe" el gesto al arrastrar.
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      inici.current = e.nativeEvent.locationX;
      setArrossegant(true);
      moure(inici.current);
    },
    onPanResponderMove: (_, gest) => moure(inici.current + gest.dx),
    onPanResponderRelease: () => {
      setArrossegant(false);
      estat.current.onSoltar?.(actual.current);
    },
    onPanResponderTerminate: () => setArrossegant(false),
  })).current;

  const fraccio = fraccioDesDe(valor, min, max);
  const posicio = fraccio * Math.max(amplada - POLZE, 0);
  const plens = Math.round(fraccio * BLOCS);

  function pas(direccio) {
    const nou = Math.min(Math.max(valor + direccio * (valor < 10 ? 1 : 5), min), max);
    onChange?.(nou);
    onSoltar?.(nou);
  }

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Radio de búsqueda"
      accessibilityValue={{ min, max, now: valor, text: `${valor} ${unitat}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => pas(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={[styles.wrap, disabled && { opacity: 0.5 }]}
    >
      <View style={styles.capcalera}>
        <Text style={styles.etiqueta}>RADIO DE BÚSQUEDA</Text>
        <View style={styles.valor}>
          <Text style={styles.valorText}>{valor} {unitat.toUpperCase()}</Text>
        </View>
      </View>

      <View
        style={styles.zona}
        onLayout={(e) => setAmplada(e.nativeEvent.layout.width)}
        {...gestos.panHandlers}
      >
        <View style={styles.pista} pointerEvents="none">
          {Array.from({ length: BLOCS }, (_, i) => (
            <View
              key={i}
              style={[styles.bloc, { backgroundColor: i < plens ? (i < BLOCS / 2 ? colors.mustard : colors.orange) : colors.paperDark }]}
            />
          ))}
        </View>
        <Animated.View
          pointerEvents="none"
          style={[styles.polze, { transform: [{ translateX: posicio }, { scale: escala }] }]}
        />
      </View>

      <View style={styles.marques} pointerEvents="none">
        {[1, 10, 25, 50, 100].map((km) => (
          <Text key={km} style={[styles.marca, { left: fraccioDesDe(km, min, max) * Math.max(amplada - POLZE, 0) + POLZE / 2 - 12 }]}>
            {km}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  capcalera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  etiqueta: { fontFamily: fonts.pixel, fontSize: 10, color: colors.muted },
  valor: {
    backgroundColor: colors.ink, borderRadius: 3, paddingHorizontal: 8, paddingVertical: 4, ...hardShadow(2, colors.orange),
  },
  valorText: { fontFamily: fonts.pixel, fontSize: 12, color: colors.mustard },
  zona: { height: 40, justifyContent: 'center' },
  pista: {
    flexDirection: 'row', gap: 2, height: 16, padding: 2, marginHorizontal: POLZE / 2 - 4,
    backgroundColor: colors.card, borderWidth: 3, borderColor: colors.ink, borderRadius: 3,
  },
  bloc: { flex: 1 },
  polze: {
    position: 'absolute', left: 0, width: POLZE, height: POLZE,
    backgroundColor: colors.card, borderWidth: 3, borderColor: colors.ink, borderRadius: 4, ...hardShadow(3),
  },
  marques: { height: 14 },
  marca: { position: 'absolute', width: 24, textAlign: 'center', fontFamily: fonts.pixel, fontSize: 8, color: colors.muted },
});
