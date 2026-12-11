import { useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, hardShadow } from '../constants/colors';
import { PlacesContext } from '../context/PlacesContext';
import { consultarTemps, descriureTemps } from '../services/tempsAPI';
import { consultarQualitatAire, nivellAire } from '../services/aireApi';
import FadeIn from './FadeIn';
import PixelIcon from './PixelIcon';
import RetroButton from './RetroButton';

const DIES = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const COLORS_AIRE = [colors.teal, colors.sky, colors.mustard, colors.orange, colors.berry, colors.ink];

const rodo = (valor) => (Number.isFinite(valor) ? Math.round(valor) : '--');
const hora = (iso) => (typeof iso === 'string' ? iso.slice(11, 16) : '--:--');

function Dada({ icona, titol, valor }) {
    return (
        <View style={styles.dada}>
            <PixelIcon name={icona} size={16} />
            <Text style={styles.dadaTitol}>{titol}</Text>
            <Text style={styles.dadaValor}>{valor}</Text>
        </View>
    );
}

// Panel completo: tiempo actual, previsión de 7 días y calidad del aire.
export default function WeatherPanel({ latitude, longitude }) {
    const { senseConnexio } = useContext(PlacesContext);
    const [temps, setTemps] = useState(null);
    const [aire, setAire] = useState(null);
    const [error, setError] = useState('');
    const [errorAire, setErrorAire] = useState('');
    const [intent, setIntent] = useState(0);

    useEffect(() => {
        let actiu = true;
        setError('');
        setErrorAire('');
        if (senseConnexio) {
            setError('Sin conexión. El tiempo se cargará cuando vuelva Internet.');
            return;
        }

        // allSettled: si falla el aire, el tiempo se sigue mostrando (y al revés).
        Promise.allSettled([
            consultarTemps(latitude, longitude),
            consultarQualitatAire(latitude, longitude),
        ]).then(([resTemps, resAire]) => {
            if (!actiu) return;
            if (resTemps.status === 'fulfilled') setTemps(resTemps.value);
            else setError(resTemps.reason?.message ?? 'No se pudo consultar el tiempo.');
            if (resAire.status === 'fulfilled') setAire(resAire.value);
            else setErrorAire(resAire.reason?.message ?? 'No se pudo consultar la calidad del aire.');
        });

        return () => { actiu = false; };
    }, [latitude, longitude, senseConnexio, intent]);

    if (error) {
        return (
            <View style={{ gap: 10 }}>
                <Text accessibilityRole="alert" style={styles.error}>▲ {error}</Text>
                <RetroButton small title="Reintentar" color={colors.card} disabled={senseConnexio} onPress={() => setIntent(intent + 1)} />
            </View>
        );
    }

    if (!temps) return <Text style={styles.carregant}>CARGANDO EL TIEMPO…</Text>;

    const { actual, dies } = temps;
    const avui = dies[0] ?? {};
    const estat = descriureTemps(actual.codi, actual.esDia);
    const nivell = aire ? nivellAire(aire.index) : null;

    return (
        <View style={{ gap: 18 }}>
            <FadeIn>
                <View style={styles.card}>
                    <Text style={styles.seccio}>EL TIEMPO AHORA</Text>
                    <View style={styles.actual}>
                        <PixelIcon name={estat.icona} size={48} color={colors.orange} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.temperatura}>{rodo(actual.temperatura)}°</Text>
                            <Text style={styles.estat}>{estat.text}</Text>
                        </View>
                    </View>
                    <View style={styles.graella}>
                        <Dada icona="thermo" titol="SENSACIÓN" valor={`${rodo(actual.sensacio)}°`} />
                        <Dada icona="drop" titol="HUMEDAD" valor={`${rodo(actual.humitat)}%`} />
                        <Dada icona="wind" titol="VIENTO" valor={`${rodo(actual.vent)} km/h`} />
                        <Dada icona="sun" titol="ÍNDICE UV" valor={rodo(avui.uv)} />
                        <Dada icona="sun" titol="AMANECER" valor={hora(avui.sortidaSol)} />
                        <Dada icona="moon" titol="ATARDECER" valor={hora(avui.postaSol)} />
                    </View>
                </View>
            </FadeIn>

            <FadeIn delay={80}>
                <Text style={styles.seccio}>PRÓXIMOS 7 DÍAS</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dies}>
                    {dies.map((dia, i) => {
                        const previsio = descriureTemps(dia.codi);
                        return (
                            <FadeIn key={dia.data} delay={120 + i * 50} from={14}>
                                <View style={[styles.dia, i === 0 && styles.avui]} accessibilityLabel={`${previsio.text}, máxima ${rodo(dia.maxima)}, mínima ${rodo(dia.minima)}`}>
                                    <Text style={styles.diaNom}>{i === 0 ? 'HOY' : DIES[new Date(`${dia.data}T12:00`).getDay()]}</Text>
                                    <PixelIcon name={previsio.icona} size={24} />
                                    <Text style={styles.diaMax}>{rodo(dia.maxima)}°</Text>
                                    <Text style={styles.diaMin}>{rodo(dia.minima)}°</Text>
                                    <Text style={styles.diaPluja}>{rodo(dia.pluja)}%</Text>
                                </View>
                            </FadeIn>
                        );
                    })}
                </ScrollView>
            </FadeIn>

            <FadeIn delay={160}>
                <View style={styles.card}>
                    <Text style={styles.seccio}>CALIDAD DEL AIRE</Text>
                    {aire ? (
                        <>
                            <View style={styles.actual}>
                                <View style={[styles.aqi, { backgroundColor: COLORS_AIRE[nivell.nivell] }]}>
                                    <Text style={[styles.aqiNum, nivell.nivell >= 4 && { color: colors.card }]}>{rodo(aire.index)}</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.estat}>{nivell.text}</Text>
                                    <Text style={styles.petit}>Índice europeo (EAQI)</Text>
                                </View>
                            </View>
                            <View style={styles.barra}>
                                {COLORS_AIRE.map((color, i) => (
                                    <View key={color} style={[styles.segment, { backgroundColor: color, opacity: i === nivell.nivell ? 1 : 0.3 }]} />
                                ))}
                            </View>
                            <View style={styles.graella}>
                                <Dada icona="leaf" titol="PM2.5" valor={`${rodo(aire.pm25)} µg`} />
                                <Dada icona="leaf" titol="PM10" valor={`${rodo(aire.pm10)} µg`} />
                                <Dada icona="leaf" titol="OZONO" valor={`${rodo(aire.ozo)} µg`} />
                                <Dada icona="leaf" titol="NO2" valor={`${rodo(aire.no2)} µg`} />
                            </View>
                        </>
                    ) : (
                        <Text style={styles.petit}>{errorAire || 'Cargando…'}</Text>
                    )}
                </View>
            </FadeIn>
            <Text style={styles.font}>Datos de Open-Meteo (Forecast y Air Quality)</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 16, gap: 14, backgroundColor: colors.card,
        borderWidth: 3, borderColor: colors.ink, borderRadius: 8, ...hardShadow(5),
        marginRight: 5, marginBottom: 5,
    },
    seccio: { fontFamily: fonts.pixel, fontSize: 12, color: colors.ink, marginBottom: 2 },
    actual: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    temperatura: { fontFamily: fonts.mono, fontSize: 56, lineHeight: 56, color: colors.ink },
    estat: { fontFamily: fonts.mono, fontSize: 26, color: colors.ink },
    graella: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    dada: {
        flexGrow: 1, flexBasis: '30%', padding: 8, gap: 4,
        backgroundColor: colors.paper, borderWidth: 2, borderColor: colors.ink, borderRadius: 4,
    },
    dadaTitol: { fontFamily: fonts.pixel, fontSize: 9, color: colors.muted },
    dadaValor: { fontFamily: fonts.mono, fontSize: 24, lineHeight: 24, color: colors.ink },
    dies: { gap: 10, paddingRight: 8, paddingBottom: 6, paddingTop: 8 },
    dia: {
        width: 70, alignItems: 'center', gap: 6, paddingVertical: 12,
        backgroundColor: colors.card, borderWidth: 3, borderColor: colors.ink, borderRadius: 6, ...hardShadow(3),
    },
    avui: { backgroundColor: colors.mustard },
    diaNom: { fontFamily: fonts.pixel, fontSize: 10, color: colors.ink },
    diaMax: { fontFamily: fonts.mono, fontSize: 24, lineHeight: 24, color: colors.ink },
    diaMin: { fontFamily: fonts.mono, fontSize: 20, lineHeight: 20, color: colors.muted },
    diaPluja: { fontFamily: fonts.pixel, fontSize: 8, color: colors.teal },
    aqi: {
        width: 72, height: 64, alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: colors.ink, borderRadius: 6,
    },
    aqiNum: { fontFamily: fonts.mono, fontSize: 40, color: colors.ink },
    barra: { flexDirection: 'row', gap: 3 },
    segment: { flex: 1, height: 10, borderWidth: 2, borderColor: colors.ink },
    petit: { fontFamily: fonts.mono, fontSize: 19, color: colors.muted },
    carregant: { fontFamily: fonts.pixel, fontSize: 12, color: colors.muted },
    error: { fontFamily: fonts.mono, fontSize: 22, color: colors.berry },
    font: { fontFamily: fonts.mono, fontSize: 18, color: colors.muted },
});
