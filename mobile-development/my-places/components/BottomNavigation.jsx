import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, hardShadow, nativeDriver, springs } from '../constants/colors';
import PixelIcon from './PixelIcon';

const apartats = [
  { href: '/', title: 'Lugares', icon: 'pin', rutes: ['/'] },
  { href: '/descobreix', title: 'Descubre', icon: 'compass', rutes: ['/descobreix'] },
  { href: '/mis-ciudades', title: 'Ciudades', icon: 'city', rutes: ['/mis-ciudades', '/ciutats'] },
  { href: '/afegir', title: 'Añadir', icon: 'plus', rutes: ['/afegir'] },
];

function Item({ apartat, actiu, onPress }) {
  const pop = useRef(new Animated.Value(1)).current;

  // Cuando la pestaña se activa, el icono "salta".
  useEffect(() => {
    if (!actiu) return;
    pop.setValue(0.6);
    Animated.spring(pop, { toValue: 1, speed: 20, bounciness: 18, useNativeDriver: nativeDriver }).start();
  }, [actiu, pop]);

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={apartat.title}
      accessibilityState={{ selected: actiu }}
      onPress={onPress}
      style={styles.item}
    >
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <PixelIcon name={apartat.icon} size={20} color={actiu ? colors.ink : colors.paper} />
      </Animated.View>
      <Text style={[styles.label, { color: actiu ? colors.ink : colors.paper }]}>{apartat.title.toUpperCase()}</Text>
    </Pressable>
  );
}

// Barra inferior flotante con un "cursor" amarillo que se desliza con muelle.
export default function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [amplada, setAmplada] = useState(0);
  const index = apartats.findIndex((apartat) => apartat.rutes.includes(pathname));

  const cursor = useRef(new Animated.Value(0)).current;
  const visible = useRef(new Animated.Value(0)).current;
  const entrada = useRef(new Animated.Value(140)).current;

  useEffect(() => {
    Animated.spring(entrada, { toValue: 0, delay: 150, ...springs.enter, useNativeDriver: nativeDriver }).start();
  }, [entrada]);

  useEffect(() => {
    if (!amplada) return;
    Animated.parallel([
      Animated.spring(cursor, { toValue: Math.max(index, 0) * (amplada / apartats.length), speed: 18, bounciness: 11, useNativeDriver: nativeDriver }),
      Animated.timing(visible, { toValue: index >= 0 ? 1 : 0, duration: 150, useNativeDriver: nativeDriver }),
    ]).start();
  }, [index, amplada, cursor, visible]);

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: insets.bottom + 12, transform: [{ translateY: entrada }] }]}
    >
      <View style={styles.bar} accessibilityRole="tablist">
        <View style={styles.row} onLayout={(e) => setAmplada(e.nativeEvent.layout.width)}>
          {amplada ? (
            <Animated.View
              style={[
                styles.cursor,
                { width: amplada / apartats.length, opacity: visible, transform: [{ translateX: cursor }] },
              ]}
            >
              <View style={styles.cursorFace} />
            </Animated.View>
          ) : null}
          {apartats.map((apartat, i) => (
            <Item
              key={apartat.href}
              apartat={apartat}
              actiu={i === index}
              onPress={() => { if (pathname !== apartat.href) router.replace(apartat.href); }}
            />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 14 },
  bar: {
    width: '100%', maxWidth: 520, backgroundColor: colors.ink,
    borderWidth: 3, borderColor: colors.ink, borderRadius: 10, padding: 6,
    ...hardShadow(5, colors.orange),
  },
  row: { flexDirection: 'row' },
  cursor: { position: 'absolute', top: 0, bottom: 0, left: 0, padding: 2 },
  cursorFace: { flex: 1, backgroundColor: colors.mustard, borderRadius: 6, borderWidth: 2, borderColor: colors.paper },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
  label: { fontFamily: fonts.pixel, fontSize: 10 },
});
