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
import SaveButton from '../../components/SaveButton';
import { consultarFotos, consultarResumWikipedia } from '../../services/properApi';
import { obrirGoogleMaps, teCoordenades } from '../../services/mapes';

export default function Detall() {
    const [carregant, setCarregant] = useState(false);
    const [error, setError] = useState('');
    const [confirmar, setConfirmar] = useState(false);
    const params = useLocalSearchParams();
    const { id } = params;
    const { llocs, setLlocs, senseConnexio } = useContext(PlacesContext);
    const router = useRouter();
    const [resumTemporal, setResumTemporal] = useState('');

    // Desde Descubre se puede abrir un lugar SIN guardarlo: entonces no está en
    // `llocs` y lo montamos con los datos que llegan por la ruta (vista previa).
    const desat = llocs.find((lloc) => lloc.id === id);
    const venDeDescobrir = typeof params.nom === 'string';
    const esTemporal = !desat && venDeDescobrir;
    const lloc = desat ?? (esTemporal ? {
        id,
        nom: params.nom,
        descripcio: resumTemporal,
        tipus: 'lloc',
        latitude: Number(params.lat),
        longitude: Number(params.lon),
        foto: typeof params.foto === 'string' ? params.foto : null,
    } : undefined);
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

    // En la vista previa cargamos el resumen de Wikipedia nada más abrir.
    useEffect(() => {
        if (!esTemporal || !pageid || resumTemporal || senseConnexio) return;
        let actiu = true;
        consultarResumWikipedia(pageid)
            .then((resum) => { if (actiu) setResumTemporal(resum); })
            .catch((error) => { if (actiu) setError(error.message); });
        return () => { actiu = false; };
    }, [esTemporal, pageid, resumTemporal, senseConnexio]);

    function guardar() {
        setLlocs((actuals) => (actuals.some((actual) => actual.id === id) ? actuals : [...actuals, lloc]));
    }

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
                        {esTemporal ? (
                            <View style={styles.previa}>
                                <Text style={styles.previaText}>VISTA PREVIA · NO GUARDADO</Text>
                            </View>
                        ) : null}
                        <Text style={styles.nom}>{lloc.nom}</Text>
                        {lloc.descripcio ? (
                            <Text style={styles.text}>{lloc.descripcio}</Text>
                        ) : esTemporal && !error ? (
                            <Text style={styles.coords}>CARGANDO RESUMEN…</Text>
                        ) : null}
                        {teCoordenades(lloc) ? (
                            <Text style={styles.coords}>
                                LAT {lloc.latitude.toFixed(5)} · LON {lloc.longitude.toFixed(5)}
                            </Text>
                        ) : null}
                    </View>
                )}
            </FadeIn>

            <FadeIn delay={130} style={styles.accions}>
                {venDeDescobrir ? (
                    <SaveButton guardat={!!desat} textGuardar="Guardar en favoritos" textGuardat="Guardado en favoritos" onSave={guardar} onOpen={() => {}} />
                ) : null}
                {teCoordenades(lloc) ? (
                    <RetroButton title="Ver en Google Maps" icon="map" color={colors.teal} textColor={colors.card} onPress={obrirMapa} />
                ) : null}
                {esWikipedia && !esTemporal ? (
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

            {desat ? <FadeIn delay={220}>
                <RetroButton
                    title={confirmar ? '¿Seguro? Toca otra vez' : (lloc.tipus === 'ciutat' ? 'Eliminar ciudad' : 'Eliminar lugar')}
                    icon="trash"
                    color={confirmar ? colors.berry : colors.card}
                    textColor={confirmar ? colors.card : colors.ink}
                    onPress={eliminar}
                />
            </FadeIn> : null}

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
    previa: { alignSelf: 'flex-start', backgroundColor: colors.sky, borderWidth: 2, borderColor: colors.ink, borderRadius: 3, paddingHorizontal: 8, paddingVertical: 4 },
    previaText: { fontFamily: fonts.pixel, fontSize: 10, color: colors.ink },
    ciutat: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    nom: { fontFamily: fonts.mono, fontSize: 36, lineHeight: 36, color: colors.ink },
    text: { fontFamily: fonts.mono, fontSize: 22, lineHeight: 24, color: colors.ink },
    coords: { fontFamily: fonts.pixel, fontSize: 11, color: colors.muted },
    accions: { gap: 14 },
    error: { fontFamily: fonts.mono, fontSize: 22, color: colors.berry },
    link: { fontFamily: fonts.mono, fontSize: 18, color: colors.muted, textDecorationLine: 'underline' },
});
