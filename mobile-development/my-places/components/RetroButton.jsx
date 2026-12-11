import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, nativeDriver, springs } from '../constants/colors';
import PixelIcon from './PixelIcon';

const OFFSET = 4;

// Botón con sombra sólida detrás. Al pulsar, la "cara" se desplaza encima
// de la sombra: parece que hundes una tecla física.
export default function RetroButton({
  title, onPress, icon, color = colors.orange, textColor = colors.ink,
  disabled = false, small = false, style, accessibilityLabel,
}) {
  const press = useRef(new Animated.Value(0)).current;
  const shift = press.interpolate({ inputRange: [0, 1], outputRange: [0, OFFSET] });

  function pressIn() {
    Animated.timing(press, { toValue: 1, duration: 60, useNativeDriver: nativeDriver }).start();
  }

  function pressOut() {
    Animated.spring(press, { toValue: 0, ...springs.pop, useNativeDriver: nativeDriver }).start();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      style={[styles.wrap, style]}
    >
      <View style={styles.shadow} />
      <Animated.View
        style={[
          styles.face,
          small && styles.small,
          { backgroundColor: disabled ? colors.paperDark : color },
          { transform: [{ translateX: shift }, { translateY: shift }] },
        ]}
      >
        {icon ? <PixelIcon name={icon} size={small ? 12 : 16} color={disabled ? colors.muted : textColor} /> : null}
        {title ? (
          <Text style={[styles.label, small && styles.smallLabel, { color: disabled ? colors.muted : textColor }]}>
            {title.toUpperCase()}
          </Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginRight: OFFSET, marginBottom: OFFSET },
  shadow: {
    position: 'absolute', top: OFFSET, left: OFFSET, right: -OFFSET, bottom: -OFFSET,
    backgroundColor: colors.ink, borderRadius: 6,
  },
  face: {
    minHeight: 52, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 6,
    borderWidth: 3, borderColor: colors.ink,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  small: { minHeight: 42, paddingVertical: 10, paddingHorizontal: 12 },
  label: { fontFamily: fonts.pixel, fontSize: 14, letterSpacing: 0.5, textAlign: 'center' },
  smallLabel: { fontSize: 12 },
});
