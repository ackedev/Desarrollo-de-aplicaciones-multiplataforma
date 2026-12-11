import { Platform } from 'react-native';

// Paleta retro: papel crema + tinta oscura + acentos "sunset" de los 70/80.
export const colors = {
  paper: '#F4E8D4',
  paperDark: '#E6D3B3',
  card: '#FFF8EC',
  ink: '#231B2E',
  muted: '#6E5F57',
  orange: '#F26B38',
  mustard: '#F4B942',
  teal: '#2A9D8F',
  berry: '#D94F70',
  sky: '#7FB8D6',
};

export const fonts = {
  pixel: 'Silkscreen_700Bold', // títulos y botones
  mono: 'VT323_400Regular', // texto largo (más legible)
};

// El driver nativo no existe en web: allí Animated corre en JS.
export const nativeDriver = Platform.OS !== 'web';

// Sombra "dura" sin desenfoque, típica del estilo retro.
export function hardShadow(offset = 4, color = colors.ink) {
  return { boxShadow: `${offset}px ${offset}px 0px ${color}` };
}

// Muelles rápidos con rebote: se nota el efecto pero no se hace lento.
export const springs = {
  pop: { speed: 22, bounciness: 14 },
  enter: { speed: 16, bounciness: 9 },
};
