import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { nativeDriver, springs } from '../constants/colors';

// Entrada con muelle: sube, crece un poco y aparece. Con `delay` creciente
// en cada elemento de una lista se consigue el efecto "cascada" (stagger).
export default function FadeIn({ delay = 0, from = 28, style, children }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(progress, { toValue: 1, ...springs.enter, useNativeDriver: nativeDriver }),
    ]).start();
  }, [delay, progress]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
          transform: [
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) },
            { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
