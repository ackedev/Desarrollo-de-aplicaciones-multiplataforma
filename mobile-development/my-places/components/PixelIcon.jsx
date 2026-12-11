import { View } from 'react-native';
import { colors } from '../constants/colors';

// Cada icono es una cuadrícula: '#' = píxel pintado, '.' = vacío.
// Así no dependemos de ninguna librería y el estilo es 100 % pixel art.
const icons = {
  pin: [
    '..####..',
    '.######.',
    '###..###',
    '###..###',
    '.######.',
    '..####..',
    '...##...',
    '...##...',
  ],
  compass: [
    '...##...',
    '..####..',
    '.##..##.',
    '##....##',
    '##....##',
    '.##..##.',
    '..####..',
    '...##...',
  ],
  city: [
    '.....###',
    '.....#.#',
    '.##..###',
    '.##..#.#',
    '####.###',
    '#..#.#.#',
    '####.###',
    '########',
  ],
  plus: [
    '...##...',
    '...##...',
    '...##...',
    '########',
    '########',
    '...##...',
    '...##...',
    '...##...',
  ],
  star: [
    '...##...',
    '...##...',
    '..####..',
    '########',
    '.######.',
    '..####..',
    '.##..##.',
    '##....##',
  ],
  check: [
    '........',
    '.......#',
    '......##',
    '#....##.',
    '##..##..',
    '.####...',
    '..##....',
    '........',
  ],
  map: [
    '##..##..',
    '#.##.###',
    '#.#..#.#',
    '#.#..#.#',
    '#.#..#.#',
    '#.#..#.#',
    '###.##.#',
    '..##..##',
  ],
  back: [
    '...#....',
    '..##....',
    '.##.....',
    '########',
    '########',
    '.##.....',
    '..##....',
    '...#....',
  ],
  arrow: [
    '....#...',
    '....##..',
    '.....##.',
    '########',
    '########',
    '.....##.',
    '....##..',
    '....#...',
  ],
  trash: [
    '..####..',
    '########',
    '........',
    '.######.',
    '.#.##.#.',
    '.#.##.#.',
    '.#.##.#.',
    '.######.',
  ],
  search: [
    '.####...',
    '#....#..',
    '#....#..',
    '#....#..',
    '.####...',
    '....##..',
    '.....##.',
    '......##',
  ],
  book: [
    '.##..##.',
    '#..##..#',
    '#..##..#',
    '#..##..#',
    '#..##..#',
    '#..##..#',
    '.##..##.',
    '........',
  ],
};

export default function PixelIcon({ name, size = 24, color = colors.ink }) {
  const grid = icons[name] ?? icons.pin;
  const pixel = size / grid.length;

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {grid.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {row.split('').map((cell, x) => (
            <View key={x} style={{ width: pixel, height: pixel, backgroundColor: cell === '#' ? color : 'transparent' }} />
          ))}
        </View>
      ))}
    </View>
  );
}
