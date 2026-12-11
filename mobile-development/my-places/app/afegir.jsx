import { useContext, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { PlacesContext } from '../context/PlacesContext';
import { colors, fonts, hardShadow, nativeDriver } from '../constants/colors';
import Screen from '../components/Screen';
import FadeIn from '../components/FadeIn';
import RetroButton from '../components/RetroButton';

function Camp({ label, multiline = false, ...props }) {
    const [focus, setFocus] = useState(false);
    return (
        <>
            <Text style={styles.label}>{label.toUpperCase()}</Text>
            <TextInput
                {...props}
                multiline={multiline}
                placeholderTextColor={colors.muted}
                onFocus={() => setFocus(true)}
                onBlur={() => setFocus(false)}
                style={[styles.input, multiline && styles.multiline, focus && styles.inputFocus]}
            />
        </>
    );
}

export default function Afegir() {
    const [nom, setNom] = useState('');
    const [descripcio, setDescripcio] = useState('');
    const [error, setError] = useState('');
    const { setLlocs } = useContext(PlacesContext);
    const router = useRouter();
    const shake = useRef(new Animated.Value(0)).current;

    // "Sacudida" del formulario cuando falta el nombre: feedback de error clásico.
    function sacsejar() {
        shake.setValue(0);
        Animated.sequence([10, -10, 7, -7, 3, 0].map((x) =>
            Animated.timing(shake, { toValue: x, duration: 45, useNativeDriver: nativeDriver })
        )).start();
    }

    function guardar() {
        if (nom.trim() === '') {
            setError('Escribe el nombre del lugar.');
            sacsejar();
            return;
        }

        setError('');
        const nouLloc = {
            id: `manual-${Date.now()}`,
            nom: nom.trim(),
            descripcio: descripcio.trim(),
        };

        setLlocs((actuals) => [...actuals, nouLloc]);
        router.replace('/');
    }

    return (
        <Screen title="Añadir lugar" subtitle="Guarda un sitio que quieras visitar o recordar.">
            <FadeIn delay={60}>
                <Animated.View style={[styles.form, { transform: [{ translateX: shake }] }]}>
                    <Camp
                        label="Nombre del lugar"
                        placeholder="Por ejemplo, Parque del Retiro"
                        accessibilityLabel="Nombre del lugar"
                        value={nom}
                        onChangeText={(text) => { setNom(text); if (error) setError(''); }}
                    />
                    <Camp
                        label="Descripción (opcional)"
                        placeholder="¿Qué te gustaría recordar de este sitio?"
                        accessibilityLabel="Descripción del lugar"
                        value={descripcio}
                        onChangeText={setDescripcio}
                        multiline
                    />
                    {error ? <Text accessibilityRole="alert" style={styles.error}>▲ {error}</Text> : null}
                </Animated.View>
            </FadeIn>
            <FadeIn delay={140}>
                <RetroButton title="Guardar lugar" icon="star" onPress={guardar} />
            </FadeIn>
        </Screen>
    );
}

const styles = StyleSheet.create({
    form: {
        gap: 10, padding: 18, backgroundColor: colors.card,
        borderWidth: 3, borderColor: colors.ink, borderRadius: 8, ...hardShadow(5),
        marginRight: 5, marginBottom: 5,
    },
    label: { fontFamily: fonts.pixel, fontSize: 12, color: colors.ink, marginTop: 6 },
    input: {
        minHeight: 52, borderWidth: 3, borderColor: colors.ink, borderRadius: 6, padding: 12, outlineStyle: 'none',
        fontFamily: fonts.mono, fontSize: 22, color: colors.ink, backgroundColor: colors.paper,
    },
    inputFocus: { borderColor: colors.orange, backgroundColor: colors.card, ...hardShadow(3, colors.orange) },
    multiline: { minHeight: 130, textAlignVertical: 'top' },
    error: { fontFamily: fonts.mono, fontSize: 22, color: colors.berry },
});
