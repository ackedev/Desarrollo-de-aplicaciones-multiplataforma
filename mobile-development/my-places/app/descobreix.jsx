import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Link, useRouter } from 'expo-router';
import { CATEGORIES, cercarLlocs } from '../services/descobrirApi';
import { obrirGoogleMaps } from '../services/mapes';
import { PlacesContext } from '../context/PlacesContext';
import { colors, fonts, hardShadow, nativeDriver } from '../constants/colors';
import Screen from '../components/Screen';
import FadeIn from '../components/FadeIn';
import RetroButton from '../components/RetroButton';
import RetroSlider from '../components/RetroSlider';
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

export default function Descobreix() {
    const [missatge, setMissatge] = useState('');
    const [mostrarAjustos, setMostrarAjustos] = useState(false);
    const [ubicacio, setUbicacio] = useState(null);
    const [categoria, setCategoria] = useState(CATEGORIES[0]);
    const [radi, setRadi] = useState(2);
    // Radio que se usó de verdad (con un tipo puede haberse ampliado) y página actual.
    const [radiConsulta, setRadiConsulta] = useState(null);
    const [hiHaMes, setHiHaMes] = useState(false);
    const [llocsPropers, setLlocsPropers] = useState([]);
    const [carregant, setCarregant] = useState(false);
    const [carregantMes, setCarregantMes] = useState(false);
    const { llocs, setLlocs, senseConnexio } = useContext(PlacesContext);
    const router = useRouter();
    const esTot = categoria.id === 'tot';

    async function cercar(coords, cat, radiKm) {
        setLlocsPropers([]);
        setHiHaMes(false);
        setMissatge(cat.id === 'tot'
            ? `Buscando lugares a menos de ${radiKm} km…`
            : `Buscando ${cat.nom.toLowerCase()} cerca de ti…`);
        const resultat = await cercarLlocs({ ...coords, categoria: cat, radiKm });
        setLlocsPropers(resultat.llocs);
        setRadiConsulta(resultat.radiKm);
        setHiHaMes(resultat.hiHaMes);
        const darrer = resultat.llocs.at(-1);
        setMissatge(resultat.llocs.length === 0
            ? (cat.id === 'tot'
                ? `No se encontraron lugares a menos de ${radiKm} km. Prueba un radio mayor.`
                : `No hay ${cat.nom.toLowerCase()} a menos de ${resultat.radiKm} km.`)
            : `${resultat.llocs.length} resultados · el más lejano a ${distancia(darrer.dist)}`);
    }

    // Envuelve una búsqueda con el estado de carga y los errores.
    async function ambCarrega(feina) {
        setCarregant(true);
        try {
            await feina();
        } catch (error) {
            setMissatge(error.message);
        } finally {
            setCarregant(false);
        }
    }

    async function obtenirUbicacio() {
        if (carregant) return;
        if (senseConnexio) {
            setMissatge('Sin conexión. Puedes seguir usando tus lugares guardados.');
            return;
        }
        setMostrarAjustos(false);
        setLlocsPropers([]);
        setUbicacio(null);
        setMissatge('Consultando ubicación…');

        await ambCarrega(async () => {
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

            const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
            setUbicacio(coords);
            await cercar(coords, categoria, radi);
        });
    }

    // Cambiar filtro o radio vuelve a buscar con la misma ubicación (sin pedir otra vez el GPS).
    function canviarCategoria(cat) {
        if (cat.id === categoria.id || carregant) return;
        setCategoria(cat);
        if (ubicacio && !senseConnexio) ambCarrega(() => cercar(ubicacio, cat, radi));
    }

    function soltarRadi(km) {
        if (ubicacio && !senseConnexio && !carregant) ambCarrega(() => cercar(ubicacio, categoria, km));
    }

    async function carregarMes() {
        if (carregantMes || !hiHaMes || !ubicacio) return;
        setCarregantMes(true);
        try {
            const resultat = await cercarLlocs({ ...ubicacio, categoria, radiKm: radiConsulta, offset: llocsPropers.length });
            setRadiConsulta(resultat.radiKm);
            setHiHaMes(resultat.hiHaMes);
            setLlocsPropers((actuals) => [
                ...actuals,
                ...resultat.llocs.filter((nou) => !actuals.some((actual) => actual.pageid === nou.pageid)),
            ]);
            setMissatge(resultat.llocs.length === 0 ? 'No hay más resultados.' : `+${resultat.llocs.length} lugares nuevos`);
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

    // Abre el detalle SIN guardar: le pasamos los datos por parámetros de la ruta.
    function veureInfo(lloc) {
        router.push({
            pathname: '/detall/[id]',
            params: {
                id: `wiki-es-${lloc.pageid}`,
                nom: lloc.title,
                lat: String(lloc.lat),
                lon: String(lloc.lon),
                ...(lloc.foto ? { foto: lloc.foto } : {}),
            },
        });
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
                <Text style={styles.etiqueta}>¿QUÉ BUSCAS?</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
                    {CATEGORIES.map((cat) => {
                        const activa = cat.id === categoria.id;
                        return (
                            <Pressable
                                key={cat.id}
                                accessibilityRole="button"
                                accessibilityState={{ selected: activa, disabled: carregant }}
                                disabled={carregant}
                                onPress={() => canviarCategoria(cat)}
                                style={[styles.categoria, activa && styles.categoriaActiva]}
                            >
                                <PixelIcon name={cat.icona} size={14} color={activa ? colors.ink : colors.muted} />
                                <Text style={[styles.categoriaText, activa && { color: colors.ink }]}>{cat.nom.toUpperCase()}</Text>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            </FadeIn>

            <FadeIn delay={80}>
                {esTot ? (
                    <RetroSlider valor={radi} onChange={setRadi} onSoltar={soltarRadi} disabled={carregant} />
                ) : (
                    <View style={styles.avis}>
                        <PixelIcon name="info" size={14} />
                        <Text style={styles.avisText}>
                            {categoria.nom}: sin radio fijo, se muestran los más cercanos (hasta 100 km).
                        </Text>
                    </View>
                )}
            </FadeIn>

            <FadeIn delay={120}>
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
                    <FadeIn key={lloc.pageid} delay={(i % 15) * 60}>
                        <View style={[styles.card, guardat && styles.cardGuardada]}>
                            <Pressable accessibilityRole="link" accessibilityLabel={`Ver información de ${lloc.title}`} onPress={() => veureInfo(lloc)} style={{ gap: 14 }}>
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
                            </Pressable>
                            <View style={styles.botons}>
                                <SaveButton
                                    style={{ flex: 1 }}
                                    guardat={guardat}
                                    textGuardat="Guardado"
                                    onSave={() => guardarFavorit(lloc)}
                                    onOpen={() => router.push({ pathname: '/detall/[id]', params: { id } })}
                                />
                                <RetroButton
                                    small
                                    title="Info"
                                    icon="info"
                                    color={colors.sky}
                                    accessibilityLabel={`Ver información de ${lloc.title}`}
                                    onPress={() => veureInfo(lloc)}
                                />
                                <RetroButton
                                    small
                                    title=""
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

            {!carregant && llocsPropers.length > 0 && hiHaMes ? (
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
                <Link href="https://query.wikidata.org/" style={styles.font}>Búsqueda: Wikidata Query Service</Link>
                <Link href="https://es.wikipedia.org/wiki/Wikipedia:Portada" style={styles.font}>Artículos y fotos: Wikipedia en español</Link>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    etiqueta: { fontFamily: fonts.pixel, fontSize: 10, color: colors.muted, marginBottom: 8 },
    categories: { gap: 8, paddingRight: 8, paddingBottom: 4 },
    categoria: {
        flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8,
        backgroundColor: colors.card, borderWidth: 2, borderColor: colors.ink, borderRadius: 4,
    },
    categoriaActiva: { backgroundColor: colors.mustard, ...hardShadow(3) },
    categoriaText: { fontFamily: fonts.pixel, fontSize: 10, color: colors.muted },
    avis: {
        flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10,
        borderWidth: 2, borderStyle: 'dashed', borderColor: colors.ink, borderRadius: 4,
    },
    avisText: { flex: 1, fontFamily: fonts.mono, fontSize: 20, color: colors.ink },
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
    botons: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    font: { fontFamily: fonts.mono, fontSize: 18, color: colors.muted, textDecorationLine: 'underline' },
});
