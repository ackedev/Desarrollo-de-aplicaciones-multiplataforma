import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { colors, nativeDriver } from '../constants/colors';
import RetroButton from './RetroButton';

// Botón de guardar con dos estados. Al pasar a "guardado" hace un "pop"
// y cambia de color, así el usuario ve claramente que ya lo tiene.
export default function SaveButton({ guardat, onSave, onOpen, textGuardar = 'Guardar', textGuardat = 'En favoritos', style }) {
  const pop = useRef(new Animated.Value(1)).current;
  const abans = useRef(guardat);

  useEffect(() => {
    if (guardat && !abans.current) {
      pop.setValue(0.75);
      Animated.spring(pop, { toValue: 1, speed: 18, bounciness: 20, useNativeDriver: nativeDriver }).start();
    }
    abans.current = guardat;
  }, [guardat, pop]);

  return (
    <Animated.View style={[style, { transform: [{ scale: pop }] }]}>
      {guardat ? (
        <RetroButton
          small
          title={textGuardat}
          icon="check"
          color={colors.teal}
          textColor={colors.card}
          onPress={onOpen}
          accessibilityLabel={`${textGuardat}. Toca para ver el detalle`}
        />
      ) : (
        <RetroButton small title={textGuardar} icon="star" color={colors.mustard} onPress={onSave} />
      )}
    </Animated.View>
  );
}
