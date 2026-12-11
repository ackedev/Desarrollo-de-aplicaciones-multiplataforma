import { createContext, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { colors, fonts } from '../constants/colors';
import { carregarLlocs, desarLlocs } from '../storage/placesStorage';
import { useNetInfo } from '@react-native-community/netinfo';


export const PlacesContext = createContext(null);

export function PlacesProvider({ children }) {
    const [llocs, setLlocs] = useState([]);
    const [carregat, setCarregat] = useState(false);
    const [error, setError] = useState('');
    const xarxa = useNetInfo();
    const senseConnexio = xarxa.isConnected === false || xarxa.isInternetReachable === false;

    useEffect(() => {
        async function carregar() {
            try {
                const llocsDesats = await carregarLlocs();
                setLlocs(llocsDesats);
                setCarregat(true);
            } catch {
                setError('No se pudieron cargar los lugares. Recarga para reintentar.');
            }
        }

        carregar();
    }, []);

    useEffect(() => {
        if (!carregat) return;

        async function desar() {
            try {
                await desarLlocs(llocs);
                setError('');
            } catch {
                setError('No se pudieron guardar los cambios. Siguen disponibles en esta sesión.');
            }
        }

        desar();
    }, [llocs, carregat]);

    if (!carregat) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper, padding: 24 }}>
                <Text accessibilityRole="alert" style={{ fontFamily: fonts.pixel, fontSize: 16, color: colors.ink, textAlign: 'center' }}>
                    {error || 'CARGANDO…'}
                </Text>
            </View>
        );
    }

    return (
        <PlacesContext.Provider value={{ llocs, setLlocs, xarxa, senseConnexio }}>
            {error ? (
                <Text accessibilityRole="alert" style={{ backgroundColor: colors.berry, color: colors.card, fontFamily: fonts.mono, fontSize: 18, padding: 8, textAlign: 'center' }}>
                    {error}
                </Text>
            ) : null}
            {children}
        </PlacesContext.Provider>
    );
}
