import { useContext, useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { PlacesContext } from '../context/PlacesContext';
import { colors, fonts, hardShadow, nativeDriver } from '../constants/colors';

// "LED" de conexión. Sin red parpadea en rojo como una consola antigua.
export default function ConnectionStatus() {
  const { xarxa, senseConnexio } = useContext(PlacesContext);
  const blink = useRef(new Animated.Value(1)).current;
  const tipus = { wifi: 'WI-FI', cellular: 'DATOS', ethernet: 'ETHERNET' }[xarxa.type];
  const comprovant = !senseConnexio && xarxa.isConnected !== true;

  const text = senseConnexio ? 'SIN CONEXIÓN' : comprovant ? 'COMPROBANDO…' : tipus ?? 'ONLINE';
  const led = senseConnexio ? colors.berry : comprovant ? colors.mustard : colors.teal;

  useEffect(() => {
    if (!senseConnexio) {
      blink.setValue(1);
      return;
    }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(blink, { toValue: 0.15, duration: 350, useNativeDriver: nativeDriver }),
      Animated.timing(blink, { toValue: 1, duration: 350, useNativeDriver: nativeDriver }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [senseConnexio, blink]);

  return (
    <View
      style={styles.pill}
      accessibilityLiveRegion="polite"
      accessibilityLabel={senseConnexio ? 'Sin conexión. Tus lugares guardados siguen disponibles' : `Conexión: ${text}`}
    >
      <Animated.View style={[styles.led, { backgroundColor: led, opacity: blink }]} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.card, borderWidth: 2, borderColor: colors.ink, borderRadius: 4,
    paddingHorizontal: 10, paddingVertical: 6, ...hardShadow(2),
  },
  led: { width: 8, height: 8, borderWidth: 1, borderColor: colors.ink },
  text: { fontFamily: fonts.pixel, fontSize: 11, color: colors.ink },
});
