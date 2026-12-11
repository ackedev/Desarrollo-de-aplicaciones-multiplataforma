import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Link, useRouter } from 'expo-router';
import { cercarCandidats, consultarFotos, filtrarVisitables } from '../services/properApi';
import { obrirGoogleMaps } from '../services/mapes';
import { PlacesContext } from '../context/PlacesContext';
import { colors, fonts, hardShadow, nativeDriver } from '../constants/colors';
import Screen from '../components/Screen';
import FadeIn from '../components/FadeIn';
import RetroButton from '../components/RetroButton';
import SaveButton from '../components/SaveButton';
import PixelIcon from '../components/PixelIcon';
import RetroImage from '../components/RetroImage';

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

const RADIS_KM = [1, 2, 5, 10];
const LOT = 20; // candidatos que clasificamos con Wikidata en cada petición
const MINIM_PER_TANDA = 5; // seguimos clasificando hasta tener al menos 5 nuevos

export default function Descobreix() {
    const [missatge, setMissatge] = useState('');
    const [mostrarAjustos, setMostrarAjustos] = useState(false);
    const [ubicacio, setUbicacio] = useState(null);
    const [radi, setRadi] = useState(2);
    const [candidats, setCandidats] = useState([]);
    const [cursor, setCursor] = useState(0);
    const [llocsPropers, setLlocsPropers] = useState([]);
    const [carregant, setCarregant] = useState(false);
    const [carregantMes, setCarregantMes] = useState(false);
    const { llocs, setLlocs, senseConnexio } = useContext(PlacesContext);
    const router = useRouter();
    const queden = candidats.length - cursor;

    // Recorre la lista de candidatos desde `inici` hasta encontrar unos cuantos
    // lugares visitables. Devuelve los nuevos y dónde hay que seguir la próxima vez.
    async function carregarTanda(llista, inici) {
        let i = inici;
        const nous = [];
        while (i < llista.length && nous.length < MINIM_PER_TANDA) {
            const lot = llista.slice(i, i + LOT);
            i += lot.length;
            nous.push(...await filtrarVisitables(lot));
        }
        try {
            const fotos = await consultarFotos(nous.map((lloc) => lloc.pageid));
            return { nous: nous.map((lloc) => ({ ...lloc, foto: fotos[lloc.pageid] ?? null })), seguent: i };
        } catch {
            return { nous, seguent: i }; // sin fotos no pasa nada: seguimos
        }
    }

    async function cercar(coords, radiKm) {
        setLlocsPropers([]);
        setCandidats([]);
        setCursor(0);
        setMissatge(`Buscando lugares a menos de ${radiKm} km…`);
        const llista = await cercarCandidats(coords.latitude, coords.longitude, radiKm * 1000, 200);
        const { nous, seguent } = await carregarTanda(llista, 0);
        setCandidats(llista);
        setCursor(seguent);
        setLlocsPropers(nous);
        setMissatge(nous.length === 0
            ? `No se encontraron lugares visitables a menos de ${radiKm} km. Prueba un radio mayor.`
            : `${nous.length} lugares encontrados`);
    }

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
            await cercar(pos.coords, radi);
        } catch (error) {
            setMissatge(error.message);
        } finally {
            setCarregant(false);
        }
    }

    // Cambiar el radio vuelve a buscar con la misma ubicación (sin volver a pedir el GPS).
    async function canviarRadi(km) {
        if (km === radi || carregant) return;
        setRadi(km);
        if (!ubicacio || senseConnexio) return;
        setCarregant(true);
        try {
            await cercar(ubicacio, km);
        } catch (error) {
            setMissatge(error.message);
        } finally {
            setCarregant(false);
        }
    }

    async function carregarMes() {
        if (carregantMes || queden <= 0) return;
        setCarregantMes(true);
        try {
            const { nous, seguent } = await carregarTanda(candidats, cursor);
            setCursor(seguent);
            setLlocsPropers((actuals) => [
                ...actuals,
                ...nous.filter((nou) => !actuals.some((actual) => actual.pageid === nou.pageid)),
            ]);
            setMissatge(nous.length === 0
                ? `No hay más lugares a menos de ${radi} km. Prueba un radio mayor.`
                : `+${nous.length} lugares nuevos`);
        } catch (error) {
            setMissatge(error.message);
        } finally {
            setCarregantMes(false);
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
            foto: lloc.foto,
        };

        setLlocs((actuals) => {
            if (actuals.some((actual) => actual.id === favorit.id)) return actuals;
            return [...actuals, favorit];
        });
    }

    return (
        <Screen title="Descubre" subtitle="Monumentos, museos, parques y otros lugares cercanos.">
            <FadeIn delay={40}>
                <Text style={styles.etiqueta}>RADIO DE BÚSQUEDA</Text>
                <View style={styles.radis}>
                    {RADIS_KM.map((km) => (
                        <RetroButton
                            key={km}
                            small
                            style={{ flex: 1 }}
                            title={`${km}km`}
                            color={km === radi ? colors.mustard : colors.card}
                            accessibilityLabel={`Radio de ${km} kilómetros${km === radi ? ', seleccionado' : ''}`}
                            disabled={carregant}
                            onPress={() => canviarRadi(km)}
                        />
                    ))}
                </View>
            </FadeIn>

            <FadeIn delay={90}>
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
                    <FadeIn key={lloc.pageid} delay={(i % MINIM_PER_TANDA) * 70}>
                        <View style={[styles.card, guardat && styles.cardGuardada]}>
                            {lloc.foto ? (
                                <View style={styles.foto}>
                                    <RetroImage uri={lloc.foto} height={140} pixel={4} />
                                </View>
                            ) : null}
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

            {!carregant && llocsPropers.length > 0 && queden > 0 ? (
                <FadeIn>
                    <RetroButton
                        title={carregantMes ? 'Buscando…' : 'Cargar más lugares'}
                        icon="plus"
                        color={colors.teal}
                        textColor={colors.card}
                        disabled={carregantMes || senseConnexio}
                        onPress={carregarMes}
                    />
                </FadeIn>
            ) : null}
            {carregantMes ? <Radar /> : null}

            <View style={{ gap: 6 }}>
                <Link href="https://es.wikipedia.org/wiki/Wikipedia:Portada" style={styles.font}>Fuente: Wikipedia en español</Link>
                <Link href="https://www.wikidata.org/wiki/Wikidata:Main_Page" style={styles.font}>Clasificación de lugares: Wikidata</Link>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    etiqueta: { fontFamily: fonts.pixel, fontSize: 10, color: colors.muted, marginBottom: 8 },
    radis: { flexDirection: 'row', gap: 6 },
    foto: {
        marginHorizontal: -16, marginTop: -16, overflow: 'hidden',
        borderBottomWidth: 3, borderColor: colors.ink, borderTopLeftRadius: 5, borderTopRightRadius: 5,
    },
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
