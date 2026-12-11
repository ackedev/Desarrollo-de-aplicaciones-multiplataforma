import { useContext, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { colors, fonts, hardShadow } from '../constants/colors';
import { PlacesContext } from '../context/PlacesContext';
import { cercarCiutats } from '../services/ciutatsApi';
import Screen from '../components/Screen';
import FadeIn from '../components/FadeIn';
import RetroButton from '../components/RetroButton';
import SaveButton from '../components/SaveButton';
import PixelIcon from '../components/PixelIcon';
import Bandera from '../components/Bandera';

const ESPERA_MS = 300;

export default function Ciutats() {
  const { llocs, setLlocs, senseConnexio } = useContext(PlacesContext);
  const router = useRouter();
  const [nom, setNom] = useState('');
  const [resultats, setResultats] = useState([]);
  const [carregant, setCarregant] = useState(false);
  const [cercat, setCercat] = useState(false);
  const [error, setError] = useState('');
  const [intent, setIntent] = useState(0);
  const [focus, setFocus] = useState(false);
  const darreraPeticio = useRef(0);

  // Búsqueda en vivo con "debounce": esperamos 300 ms sin teclear antes de
  // llamar a la API. Si escribes otra letra antes, el cleanup cancela el timer.
  useEffect(() => {
    const text = nom.trim();
    if (text.length < 2) {
      darreraPeticio.current++;
      setResultats([]);
      setCercat(false);
      setCarregant(false);
      setError('');
      return;
    }
    if (senseConnexio) {
      darreraPeticio.current++;
      setCarregant(false);
      setError('Sin conexión. Vuelve a buscar cuando tengas Internet.');
      return;
    }

    setCarregant(true);
    const peticio = ++darreraPeticio.current;
    const temporitzador = setTimeout(async () => {
      try {
        const ciutats = await cercarCiutats(text);
        // Solo pintamos la respuesta si es de la última búsqueda (evita que
        // una respuesta lenta de "Pa" pise la de "Palma").
        if (peticio !== darreraPeticio.current) return;
        setResultats(ciutats);
        setCercat(true);
        setError('');
      } catch {
        if (peticio === darreraPeticio.current) setError('No se pudo buscar. Comprueba tu conexión y vuelve a intentarlo.');
      } finally {
        if (peticio === darreraPeticio.current) setCarregant(false);
      }
    }, ESPERA_MS);

    return () => clearTimeout(temporitzador);
  }, [nom, senseConnexio, intent]);

  function guardar(ciutat) {
    setLlocs((actuals) => {
      if (actuals.some((lloc) => lloc.id === ciutat.id)) return actuals;
      return [...actuals, ciutat];
    });
  }

  return (
    <Screen title="Buscar ciudades" subtitle="Los resultados aparecen mientras escribes." back>
      <FadeIn delay={60}>
        <View style={[styles.cercador, focus && styles.cercadorFocus]}>
          <PixelIcon name="search" size={20} color={focus ? colors.orange : colors.ink} />
          <TextInput
            style={styles.input}
            placeholder="Por ejemplo, Palma"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Ciudad que quieres buscar"
            value={nom}
            onChangeText={setNom}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            autoCorrect={false}
            returnKeyType="search"
          />
          {carregant ? <Text style={styles.estat}>…</Text> : null}
        </View>
      </FadeIn>

      {nom.trim().length === 1 ? <Text style={styles.info}>Escribe al menos 2 letras.</Text> : null}
      {error ? (
        <View style={{ gap: 10 }}>
          <Text accessibilityRole="alert" style={styles.error}>▲ {error}</Text>
          <RetroButton small title="Reintentar" color={colors.card} disabled={senseConnexio} onPress={() => setIntent(intent + 1)} />
        </View>
      ) : null}
      {cercat && !carregant && resultats.length === 0 ? <Text style={styles.info}>No se encontraron ciudades.</Text> : null}

      <View style={[styles.llista, carregant && { opacity: 0.6 }]}>
        {resultats.map((ciutat, i) => {
          const guardada = llocs.some((lloc) => lloc.id === ciutat.id);

          return (
            <FadeIn key={ciutat.id} delay={i * 40} from={16}>
              <View style={styles.resultat}>
                <View style={styles.fila}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{ciutat.nom}</Text>
                    <Text style={styles.description}>{ciutat.descripcio}</Text>
                  </View>
                  <Bandera codiPais={ciutat.codiPais} amplada={54} />
                </View>
                <SaveButton
                  style={{ alignSelf: 'flex-start' }}
                  guardat={guardada}
                  textGuardat="Guardada"
                  onSave={() => guardar(ciutat)}
                  onOpen={() => router.push({ pathname: '/detall/[id]', params: { id: ciutat.id } })}
                />
              </View>
            </FadeIn>
          );
        })}
      </View>

      <Link href="https://open-meteo.com/en/docs/geocoding-api" style={styles.source}>
        Datos de Open-Meteo y GeoNames
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cercador: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14,
    backgroundColor: colors.card, borderWidth: 3, borderColor: colors.ink, borderRadius: 8,
    ...hardShadow(4), marginRight: 4, marginBottom: 4,
  },
  cercadorFocus: { borderColor: colors.orange, ...hardShadow(4, colors.orange) },
  input: { flex: 1, minHeight: 54, outlineStyle: 'none', fontFamily: fonts.mono, fontSize: 24, color: colors.ink },
  estat: { fontFamily: fonts.pixel, fontSize: 16, color: colors.orange },
  info: { fontFamily: fonts.mono, fontSize: 22, color: colors.muted },
  error: { fontFamily: fonts.mono, fontSize: 22, color: colors.berry },
  llista: { gap: 12 },
  fila: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  resultat: {
    gap: 12, padding: 14,
    backgroundColor: colors.card, borderWidth: 3, borderColor: colors.ink, borderRadius: 8,
  },
  name: { fontFamily: fonts.mono, fontSize: 26, lineHeight: 26, color: colors.ink },
  description: { fontFamily: fonts.mono, fontSize: 19, color: colors.muted },
  source: { fontFamily: fonts.mono, fontSize: 18, color: colors.muted, textDecorationLine: 'underline' },
});
