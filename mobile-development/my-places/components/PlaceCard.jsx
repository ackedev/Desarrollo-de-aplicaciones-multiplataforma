import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, hardShadow, nativeDriver, springs } from '../constants/colors';
import { PlacesContext } from '../context/PlacesContext';
import { consultarResumWikipedia } from '../services/properApi';
import PixelIcon from './PixelIcon';
import RetroButton from './RetroButton';
import RetroImage from './RetroImage';

export default function PlaceCard({ lloc }) {
    const { setLlocs, senseConnexio } = useContext(PlacesContext);
    const router = useRouter();
    const [error, setError] = useState('');
    const [intent, setIntent] = useState(0);
    const escala = useRef(new Animated.Value(1)).current;
    const esWikipedia = lloc.id.startsWith('wiki-es-');
    const necessitaResum = esWikipedia && (
        !lloc.descripcio || lloc.descripcio === 'Lugar cercano con artículo en Wikipedia en español'
    );

    useEffect(() => {
        if (!necessitaResum) return;
        if (senseConnexio) {
            setError('Sin conexión. La descripción se cargará cuando vuelva Internet.');
            return;
        }
        let actiu = true;
        setError('');

        async function carregarResum() {
            try {
                const resum = await consultarResumWikipedia(Number(lloc.id.slice('wiki-es-'.length)));
                if (!actiu) return;
                setLlocs((actuals) => actuals.map((actual) =>
                    actual.id === lloc.id ? { ...actual, descripcio: resum } : actual
                ));
            } catch {
                if (actiu) setError('No se pudo cargar la descripción. Puedes reintentar o abrir el detalle.');
            }
        }

        carregarResum();
        return () => { actiu = false; };
    }, [lloc.id, necessitaResum, setLlocs, intent, senseConnexio]);

    function animar(valor) {
        Animated.spring(escala, { toValue: valor, ...springs.pop, useNativeDriver: nativeDriver }).start();
    }

    return (
        <Animated.View style={{ transform: [{ scale: escala }] }}>
            <Pressable
                accessibilityRole="link"
                accessibilityLabel={`${lloc.nom}. Ver detalle`}
                onPress={() => router.push({ pathname: '/detall/[id]', params: { id: lloc.id } })}
                onPressIn={() => animar(0.96)}
                onPressOut={() => animar(1)}
                style={styles.card}
            >
                {lloc.foto ? (
                    <View style={styles.foto}>
                        <RetroImage uri={lloc.foto} height={130} pixel={4} />
                    </View>
                ) : null}
                <View style={styles.top}>
                    <View style={[styles.tag, { backgroundColor: esWikipedia ? colors.sky : colors.mustard }]}>
                        <PixelIcon name={esWikipedia ? 'book' : 'pin'} size={10} />
                        <Text style={styles.tagText}>{esWikipedia ? 'WIKIPEDIA' : 'MANUAL'}</Text>
                    </View>
                    <PixelIcon name="arrow" size={16} />
                </View>

                <Text style={styles.title}>{lloc.nom}</Text>

                {necessitaResum ? (
                    <View style={{ gap: 8 }}>
                        <Text style={styles.description} accessibilityRole={error ? 'alert' : undefined}>
                            {error || 'Cargando descripción…'}
                        </Text>
                        {error ? <RetroButton small title="Reintentar" color={colors.card} disabled={senseConnexio} onPress={() => setIntent(intent + 1)} /> : null}
                    </View>
                ) : lloc.descripcio ? (
                    <Text style={styles.description} numberOfLines={3}>{lloc.descripcio}</Text>
                ) : null}
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.card, padding: 18, gap: 10,
        borderWidth: 3, borderColor: colors.ink, borderRadius: 8, ...hardShadow(5),
        marginRight: 5, marginBottom: 5,
    },
    foto: {
        marginHorizontal: -18, marginTop: -18, marginBottom: 4, overflow: 'hidden',
        borderBottomWidth: 3, borderColor: colors.ink, borderTopLeftRadius: 5, borderTopRightRadius: 5,
    },
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    tag: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        borderWidth: 2, borderColor: colors.ink, borderRadius: 3, paddingHorizontal: 6, paddingVertical: 3,
    },
    tagText: { fontFamily: fonts.pixel, fontSize: 10, color: colors.ink },
    title: { fontFamily: fonts.mono, fontSize: 30, lineHeight: 30, color: colors.ink },
    description: { fontFamily: fonts.mono, fontSize: 20, lineHeight: 22, color: colors.muted },
});
