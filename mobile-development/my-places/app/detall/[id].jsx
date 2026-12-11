import { useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { PlacesContext } from '../../context/PlacesContext';
import { colors, fonts, hardShadow } from '../../constants/colors';
import Bandera from '../../components/Bandera';
import Screen from '../../components/Screen';
import FadeIn from '../../components/FadeIn';
import RetroButton from '../../components/RetroButton';
import WeatherPanel from '../../components/WeatherPanel';
import RetroImage from '../../components/RetroImage';
import { consultarFotos, consultarResumWikipedia } from '../../services/properApi';
import { obrirGoogleMaps, teCoordenades } from '../../services/mapes';

export default function Detall() {
    const [carregant, setCarregant] = useState(false);
    const [error, setError] = useState('');
    const [confirmar, setConfirmar] = useState(false);
    const { id } = useLocalSearchParams();
    const { llocs, setLlocs, senseConnexio } = useContext(PlacesContext);
    const router = useRouter();

    const lloc = llocs.find((lloc) => lloc.id === id);
    const esWikipedia = lloc?.id.startsWith('wiki-es-');
    const pageid = esWikipedia ? Number(lloc.id.slice('wiki-es-'.length)) : null;

    // Foto de Wikipedia: si el lugar aún no la tiene guardada, la pedimos una vez.
    // `undefined` = no se ha consultado; `null` = el artículo no tiene foto.
    useEffect(() => {
        if (!esWikipedia || lloc.foto !== undefined || senseConnexio) return;
        let actiu = true;
        consultarFotos([pageid]).then((fotos) => {
            if (!actiu) return;
            setLlocs((actuals) => actuals.map((actual) =>
                actual.id === id ? { ...actual, foto: fotos[pageid] ?? null } : actual
            ));
        }).catch(() => {});
        return () => { actiu = false; };
    }, [esWikipedia, lloc?.foto, pageid, id, setLlocs, senseConnexio]);

    // Si no se confirma en 3 s, el botón de eliminar vuelve a su estado normal.
    useEffect(() => {
        if (!confirmar) return;
        const temps = setTimeout(() => setConfirmar(false), 3000);
        return () => clearTimeout(temps);
    }, [confirmar]);

    function eliminar() {
        if (!confirmar) {
            setConfirmar(true);
            return;
        }
        setLlocs((actuals) => actuals.filter((actual) => actual.id !== id));
        router.replace(lloc?.tipus === 'ciutat' ? '/mis-ciudades' : '/');
    }

    async function carregarResum() {
        if (senseConnexio) {
            setError('Sin conexión. Vuelve a intentarlo cuando tengas Internet.');
            return;
        }
        setCarregant(true);
        setError('');

        try {
            const resum = await consultarResumWikipedia(pageid);
            setLlocs((actuals) => actuals.map((actual) =>
                actual.id === id ? { ...actual, descripcio: resum } : actual
            ));
        } catch (error) {
            setError(error.message);
        } finally {
            setCarregant(false);
        }
    }

    async function obrirMapa() {
        try {
            await obrirGoogleMaps(lloc.latitude, lloc.longitude);
        } catch {
            setError('No se pudo abrir Google Maps.');
        }
    }

    if (!lloc) {
        return (
            <Screen title="Ups" subtitle="Lugar no encontrado." back />
        );
    }

    return (
        <Screen title={lloc.tipus === 'ciutat' ? 'Ciudad' : 'Detalle'} back>
            <FadeIn delay={60}>
                {lloc.tipus === 'ciutat' ? (
                    <View style={styles.card}>
                        <View style={styles.ciutat}>
                            <Text style={[styles.nom, { flex: 1 }]}>{lloc.nom}</Text>
                            <Bandera codiPais={lloc.codiPais} amplada={64} />
                        </View>
                        {lloc.descripcio ? <Text style={styles.text}>{lloc.descripcio}</Text> : null}
                    </View>
                ) : (
                    <View style={styles.card}>
                        {lloc.foto ? (
                            <View style={styles.foto}>
                                <RetroImage uri={lloc.foto} height={220} pixel={4} />
                            </View>
                        ) : null}
                        <Text style={styles.nom}>{lloc.nom}</Text>
                        {lloc.descripcio ? <Text style={styles.text}>{lloc.descripcio}</Text> : null}
                        {teCoordenades(lloc) ? (
                            <Text style={styles.coords}>
                                LAT {lloc.latitude.toFixed(5)} · LON {lloc.longitude.toFixed(5)}
                            </Text>
                        ) : null}
                    </View>
                )}
            </FadeIn>

            <FadeIn delay={130} style={styles.accions}>
                {teCoordenades(lloc) ? (
                    <RetroButton title="Ver en Google Maps" icon="map" color={colors.teal} textColor={colors.card} onPress={obrirMapa} />
                ) : null}
                {esWikipedia ? (
                    <RetroButton
                        title={carregant ? 'Consultando…' : 'Ampliar información'}
                        icon="book"
                        color={colors.sky}
                        onPress={carregarResum}
                        disabled={carregant || senseConnexio}
                    />
                ) : null}
                {error ? <Text accessibilityRole="alert" style={styles.error}>▲ {error}</Text> : null}
            </FadeIn>

            {teCoordenades(lloc) ? (
                <FadeIn delay={200}>
                    <WeatherPanel latitude={lloc.latitude} longitude={lloc.longitude} />
                </FadeIn>
            ) : null}

            <FadeIn delay={220}>
                <RetroButton
                    title={confirmar ? '¿Seguro? Toca otra vez' : (lloc.tipus === 'ciutat' ? 'Eliminar ciudad' : 'Eliminar lugar')}
                    icon="trash"
                    color={confirmar ? colors.berry : colors.card}
                    textColor={confirmar ? colors.card : colors.ink}
                    onPress={eliminar}
                />
            </FadeIn>

            {esWikipedia ? (
                <FadeIn delay={240} style={{ gap: 6 }}>
                    <Link href={`https://es.wikipedia.org/?curid=${pageid}`} style={styles.link}>Leer en Wikipedia</Link>
                    <Link href="https://creativecommons.org/licenses/by-sa/4.0/" style={styles.link}>Texto de Wikipedia · CC BY-SA 4.0</Link>
                </FadeIn>
            ) : null}
        </Screen>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 18, gap: 12, backgroundColor: colors.card,
        borderWidth: 3, borderColor: colors.ink, borderRadius: 8, ...hardShadow(5),
        marginRight: 5, marginBottom: 5,
    },
    foto: { marginHorizontal: -18, marginTop: -18, borderBottomWidth: 3, borderColor: colors.ink, borderTopLeftRadius: 5, borderTopRightRadius: 5, overflow: 'hidden' },
    ciutat: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    nom: { fontFamily: fonts.mono, fontSize: 36, lineHeight: 36, color: colors.ink },
    text: { fontFamily: fonts.mono, fontSize: 22, lineHeight: 24, color: colors.ink },
    coords: { fontFamily: fonts.pixel, fontSize: 11, color: colors.muted },
    accions: { gap: 14 },
    error: { fontFamily: fonts.mono, fontSize: 22, color: colors.berry },
    link: { fontFamily: fonts.mono, fontSize: 18, color: colors.muted, textDecorationLine: 'underline' },
});
