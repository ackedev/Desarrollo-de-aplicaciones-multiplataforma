import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { useFonts } from 'expo-font';
import { Silkscreen_700Bold } from '@expo-google-fonts/silkscreen';
import { VT323_400Regular } from '@expo-google-fonts/vt323';
import { colors } from '../constants/colors';
import { PlacesProvider } from '../context/PlacesContext';
import BottomNavigation from '../components/BottomNavigation';

export default function Layout() {
  const [fontsCarregades] = useFonts({ Silkscreen_700Bold, VT323_400Regular });

  // Sin las fuentes pixel la primera pantalla "saltaría" de estilo: esperamos.
  if (!fontsCarregades) return <View style={{ flex: 1, backgroundColor: colors.paper }} />;

  return (
    <PlacesProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: colors.paper }}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.paper },
            animation: 'fade',
            animationDuration: 180,
          }}
        >
          <Stack.Screen name="index" options={{ title: 'Mis lugares' }} />
          <Stack.Screen name="descobreix" options={{ title: 'Descubre' }} />
          <Stack.Screen name="mis-ciudades" options={{ title: 'Mis ciudades' }} />
          <Stack.Screen name="ciutats" options={{ title: 'Buscar ciudades', animation: 'slide_from_right' }} />
          <Stack.Screen name="afegir" options={{ title: 'Añadir lugar' }} />
          <Stack.Screen name="detall/[id]" options={{ title: 'Detalle', animation: 'slide_from_bottom' }} />
        </Stack>
        <BottomNavigation />
      </View>
    </PlacesProvider>
  );
}
