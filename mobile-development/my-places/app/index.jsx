import { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, hardShadow } from '../constants/colors';
import { PlacesContext } from '../context/PlacesContext';
import PlaceCard from '../components/PlaceCard';
import Screen from '../components/Screen';
import FadeIn from '../components/FadeIn';
import PixelIcon from '../components/PixelIcon';
import RetroButton from '../components/RetroButton';

// Contador estilo marcador arcade: siempre 2 dígitos (03, 12…).
function Marcador({ titol, valor, color, icon }) {
  return (
    <View style={[styles.marcador, { backgroundColor: color }]}>
      <PixelIcon name={icon} size={18} />
      <Text style={styles.marcadorValor}>{String(valor).padStart(2, '0')}</Text>
      <Text style={styles.marcadorTitol}>{titol}</Text>
    </View>
  );
}

export default function Home() {
  const { llocs } = useContext(PlacesContext);
  const router = useRouter();
  const llocsGuardats = llocs.filter((lloc) => lloc.tipus !== 'ciutat');
  const ciutats = llocs.length - llocsGuardats.length;

  return (
    <Screen title="Mis lugares" subtitle="Tu colección de sitios guardados.">
      <FadeIn delay={60} style={styles.marcadors}>
        <Marcador titol="LUGARES" valor={llocsGuardats.length} color={colors.mustard} icon="pin" />
        <Marcador titol="CIUDADES" valor={ciutats} color={colors.sky} icon="city" />
      </FadeIn>

      {llocsGuardats.length === 0 ? (
        <FadeIn delay={140}>
          <View style={styles.buit}>
            <PixelIcon name="compass" size={56} color={colors.orange} />
            <Text style={styles.buitTitol}>SIN LUGARES GUARDADOS</Text>
            <Text style={styles.buitText}>Encuentra sitios cerca de ti o añade uno a mano.</Text>
            <View style={styles.buitBotons}>
              <RetroButton title="Descubrir" icon="compass" onPress={() => router.replace('/descobreix')} />
              <RetroButton title="Añadir" icon="plus" color={colors.card} onPress={() => router.replace('/afegir')} />
            </View>
          </View>
        </FadeIn>
      ) : null}

      {llocsGuardats.map((lloc, i) => (
        <FadeIn key={lloc.id} delay={120 + i * 60}>
          <PlaceCard lloc={lloc} />
        </FadeIn>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  marcadors: { flexDirection: 'row', gap: 14 },
  marcador: {
    flex: 1, padding: 14, gap: 8, borderWidth: 3, borderColor: colors.ink, borderRadius: 8,
    ...hardShadow(4), marginRight: 4, marginBottom: 4,
  },
  marcadorValor: { fontFamily: fonts.pixel, fontSize: 34, color: colors.ink },
  marcadorTitol: { fontFamily: fonts.pixel, fontSize: 11, color: colors.ink },
  buit: {
    alignItems: 'center', gap: 12, padding: 24,
    borderWidth: 3, borderStyle: 'dashed', borderColor: colors.ink, borderRadius: 8,
  },
  buitTitol: { fontFamily: fonts.pixel, fontSize: 16, color: colors.ink, textAlign: 'center' },
  buitText: { fontFamily: fonts.mono, fontSize: 22, color: colors.muted, textAlign: 'center' },
  buitBotons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 6 },
});
