import { useContext } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { PlacesContext } from '../context/PlacesContext';
import CityCard from '../components/CityCard';
import Screen from '../components/Screen';
import FadeIn from '../components/FadeIn';
import RetroButton from '../components/RetroButton';
import { colors, fonts } from '../constants/colors';

export default function MisCiudades() {
  const { llocs } = useContext(PlacesContext);
  const router = useRouter();
  const ciutats = llocs.filter((lloc) => lloc.tipus === 'ciutat');

  return (
    <Screen title="Mis ciudades" subtitle="Tus ciudades y su temperatura ahora mismo.">
      <FadeIn delay={60}>
        <RetroButton title="Buscar ciudades" icon="search" color={colors.teal} textColor={colors.card} onPress={() => router.push('/ciutats')} />
      </FadeIn>
      {ciutats.length === 0 ? (
        <FadeIn delay={120}><Text style={styles.buit}>Todavía no tienes ciudades guardadas.</Text></FadeIn>
      ) : null}
      {ciutats.map((ciutat, i) => (
        <FadeIn key={ciutat.id} delay={120 + i * 60}>
          <CityCard lloc={ciutat} />
        </FadeIn>
      ))}
      <Link href="https://open-meteo.com/" style={styles.source}>Temperaturas de Open-Meteo</Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  buit: { fontFamily: fonts.mono, fontSize: 22, color: colors.muted },
  source: { fontFamily: fonts.mono, fontSize: 18, color: colors.muted, textDecorationLine: 'underline' },
});
