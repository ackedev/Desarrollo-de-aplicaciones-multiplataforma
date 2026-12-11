import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fonts } from '../constants/colors';
import FadeIn from './FadeIn';
import ConnectionStatus from './ConnectionStatus';
import RetroButton from './RetroButton';

// Contenedor común: cabecera retro + scroll con hueco para la barra flotante.
export default function Screen({ title, subtitle, back = false, children }) {
  const router = useRouter();

  function tornar() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.topRow}>
            {back ? <RetroButton title="Volver" icon="back" small color={colors.card} onPress={tornar} /> : <View />}
            <ConnectionStatus />
          </View>

          <FadeIn from={16}>
            <View style={styles.stripes}>
              {[colors.orange, colors.mustard, colors.teal, colors.berry].map((color) => (
                <View key={color} style={[styles.stripe, { backgroundColor: color }]} />
              ))}
            </View>
            <Text style={styles.title} accessibilityRole="header">{title.toUpperCase()}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </FadeIn>

          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  container: {
    width: '100%', maxWidth: 760, alignSelf: 'center',
    padding: 20, paddingBottom: 150, gap: 18,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 46 },
  stripes: { flexDirection: 'row', gap: 4, marginBottom: 14 },
  stripe: { width: 34, height: 6, borderRadius: 1 },
  title: {
    fontFamily: fonts.pixel, fontSize: 26, lineHeight: 32, color: colors.ink,
    textShadowColor: colors.orange, textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0,
  },
  subtitle: { fontFamily: fonts.mono, fontSize: 22, color: colors.muted, marginTop: 6 },
});
