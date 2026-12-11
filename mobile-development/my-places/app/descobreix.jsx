import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Link, useRouter } from 'expo-router';
import { cercarLlocsPropers } from '../services/properApi';
import { obrirGoogleMaps } from '../services/mapes';
import { PlacesContext } from '../context/PlacesContext';
import { colors, fonts, hardShadow, nativeDriver } from '../constants/colors';
import Screen from '../components/Screen';
import FadeIn from '../components/FadeIn';
import RetroButton from '../components/RetroButton';
import SaveButton from '../components/SaveButton';
import PixelIcon from '../components/PixelIcon';

// Radar pixel: dos cuadrados que crecen y se desvanecen en bucle mientras busca.
function Radar() {
    const ona = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const loop = Animated.loop(Animated.timing(ona, { toValue: 1, duration: 1100, useNativeDriver: nativeDriver }));
        loop.start();
        return () => loop.stop();
    }, [ona]);

    const estil = (desfase) => {
        const v = Animated.modulo(Animated.add(ona, desfase), 1);
        return {
            opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
            transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.6] }) }],
        };
    };

    return (
        <View style={styles.radar} accessibilityLabel="Buscando">
            <Animated.View style={[styles.ona, estil(0)]} />
            <Animated.View style={[styles.ona, estil(0.5)]} />
            <PixelIcon name="compass" size={28} color={colors.orange} />
        </View>
    );
}

function distancia(metres) {
    if (!Number.isFinite(metres)) return null;
    return metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(1)} km`;
}

export default function Descobreix() {
    const [missatge, setMissatge] = useState('');
    const [mostrarAjustos, setMostrarAjustos] = useState(false);
    const [ubicacio, setUbicacio] = useState(null);
    const [llocsPropers, setLlocsPropers] = useState([]);
    const [carregant, setCarregant] = useState(false);
    const { llocs, setLlocs, senseConnexio } = useContext(PlacesContext);
    const router = useRouter();

    async function obtenirUbicacio() {
        if (carregant) return;
        if (senseConnexio) {
            setMissatge('Sin conexión. Puedes seguir usando tus lugares guardados.');
            return;
        }
        setCarregant(true);
        setMostrarAjustos(false);
        setLlocsPropers([]);
        setUbicacio(null);
        setMissatge('Consultando ubicación…');

        try {
            const permis = await Location.requestForegroundPermissionsAsync();

            if (permis.status !== 'granted') {
                if (Platform.OS === 'web') {
                    setMissatge('Permite la ubicación en los ajustes de este sitio en tu navegador y vuelve a buscar.');
                } else if (!permis.canAskAgain) {
                    setMostrarAjustos(true);
                    setMissatge('Activa el permiso de ubicación en los ajustes de la app. Después vuelve aquí y pulsa Buscar cerca de mí.');
                } else {
                    setMissatge('Permiso denegado. Pulsa Buscar cerca de mí para volver a solicitarlo.');
                }
                return;
            }

            if (!await Location.hasServicesEnabledAsync()) {
                setMissatge('La localización del dispositivo está desactivada. Actívala en los ajustes y vuelve a buscar.');
                return;
            }

            let pos;
            try {
                pos = await Location.getCurrentPositionAsync({});
            } catch {
                setMissatge('No se pudo obtener la ubicación. Comprueba la localización del dispositivo y vuelve a buscar.');
                return;
            }

            setUbicacio(pos.coords);
            setMissatge('Buscando lugares cercanos…');
            const resultats = await cercarLlocsPropers(pos.coords.latitude, pos.coords.longitude);
            setLlocsPropers(resultats);
            setMissatge(resultats.length === 0
                ? 'No se encontraron lugares visitables confirmados a menos de 2 km.'
                : `${resultats.length} lugares encontrados`);
        } catch (error) {
            setMissatge(error.message);
        } finally {
            setCarregant(false);
        }
    }

    async function obrirAjustos() {
        try {
            await Linking.openSettings();
        } catch {
            setMissatge('No se pudieron abrir los ajustes. Ábrelos manualmente y revisa el permiso de ubicación de la app.');
        }
    }

    async function obrirMapa(lloc) {
        try {
            await obrirGoogleMaps(lloc.lat, lloc.lon);
        } catch {
            setMissatge('No se pudo abrir Google Maps.');
        }
    }

    function guardarFavorit(lloc) {
        const favorit = {
            id: `wiki-es-${lloc.pageid}`,
            nom: lloc.title,
            descripcio: '',
            tipus: 'lloc',
            latitude: lloc.lat,
            longitude: lloc.lon,
        };

        setLlocs((actuals) => {
            if (actuals.some((actual) => actual.id === favorit.id)) return actuals;
            return [...actuals, favorit];
        });
    }

    return (
        <Screen title="Descubre" subtitle="Monumentos, museos, parques y otros lugares cercanos.">
            <FadeIn delay={60}>
                <RetroButton
                    title={carregant ? 'Buscando…' : 'Buscar cerca de mí'}
                    icon="compass"
                    onPress={obtenirUbicacio}
                    disabled={carregant || senseConnexio}
                />
            </FadeIn>

            {carregant ? <FadeIn><Radar /></FadeIn> : null}

            {ubicacio ? (
                <Text style={styles.coords}>
                    LAT {ubicacio.latitude.toFixed(5)} · LON {ubicacio.longitude.toFixed(5)}
                </Text>
            ) : null}
            {missatge ? <Text accessibilityLiveRegion="polite" style={styles.missatge}>&gt; {missatge}</Text> : null}
            {mostrarAjustos ? <RetroButton title="Abrir ajustes" color={colors.card} onPress={obrirAjustos} /> : null}

            {llocsPropers.map((lloc, i) => {
                const id = `wiki-es-${lloc.pageid}`;
                const guardat = llocs.some((actual) => actual.id === id);
                const dist = distancia(lloc.dist);

                return (
                    <FadeIn key={lloc.pageid} delay={i * 70}>
                        <View style={[styles.card, guardat && styles.cardGuardada]}>
                            <View style={styles.cap}>
                                <Text style={styles.titol}>{lloc.title}</Text>
                                {dist ? (
                                    <View style={styles.dist}>
                                        <PixelIcon name="pin" size={10} />
                                        <Text style={styles.distText}>{dist}</Text>
                                    </View>
                                ) : null}
                            </View>
                            <View style={styles.botons}>
                                <SaveButton
                                    style={{ flex: 1 }}
                                    guardat={guardat}
                                    onSave={() => guardarFavorit(lloc)}
                                    onOpen={() => router.push({ pathname: '/detall/[id]', params: { id } })}
                                />
                                <RetroButton
                                    small
                                    title="Maps"
                                    icon="map"
                                    color={colors.card}
                                    accessibilityLabel={`Abrir ${lloc.title} en Google Maps`}
                                    onPress={() => obrirMapa(lloc)}
                                />
                            </View>
                        </View>
                    </FadeIn>
                );
            })}

            <View style={{ gap: 6 }}>
                <Link href="https://es.wikipedia.org/wiki/Wikipedia:Portada" style={styles.font}>Fuente: Wikipedia en español</Link>
                <Link href="https://www.wikidata.org/wiki/Wikidata:Main_Page" style={styles.font}>Clasificación de lugares: Wikidata</Link>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    radar: { height: 110, alignItems: 'center', justifyContent: 'center' },
    ona: {
        position: 'absolute', width: 90, height: 90,
        borderWidth: 3, borderColor: colors.orange, borderRadius: 4,
    },
    coords: { fontFamily: fonts.pixel, fontSize: 11, color: colors.muted },
    missatge: { fontFamily: fonts.mono, fontSize: 22, color: colors.ink },
    card: {
        padding: 16, gap: 14, backgroundColor: colors.card,
        borderWidth: 3, borderColor: colors.ink, borderRadius: 8, ...hardShadow(5),
        marginRight: 5, marginBottom: 5,
    },
    cardGuardada: { ...hardShadow(5, colors.teal) },
    cap: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    titol: { flex: 1, fontFamily: fonts.mono, fontSize: 28, lineHeight: 28, color: colors.ink },
    dist: {
        flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.mustard,
        borderWidth: 2, borderColor: colors.ink, borderRadius: 3, paddingHorizontal: 6, paddingVertical: 3,
    },
    distText: { fontFamily: fonts.pixel, fontSize: 10, color: colors.ink },
    botons: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    font: { fontFamily: fonts.mono, fontSize: 18, color: colors.muted, textDecorationLine: 'underline' },
});
