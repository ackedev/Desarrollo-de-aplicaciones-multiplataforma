import { StyleSheet, View } from 'react-native';
import { colors } from '../constants/colors';
import { urlBandera } from '../services/banderes';
import RetroImage from './RetroImage';

// Bandera del país pasada por el mismo filtro retro que las fotos.
export default function Bandera({ codiPais, amplada = 48 }) {
    const uri = urlBandera(codiPais, 80);
    if (!uri) return null;
    const alcada = Math.round(amplada * 0.66);

    return (
        <View style={[styles.marc, { width: amplada + 4, height: alcada + 4 }]} accessibilityLabel={`Bandera ${codiPais.toUpperCase()}`}>
            <RetroImage uri={uri} height={alcada} pixel={2} mode="bandera" style={{ width: amplada }} />
        </View>
    );
}

const styles = StyleSheet.create({
    marc: { borderWidth: 2, borderColor: colors.ink, borderRadius: 2, overflow: 'hidden' },
});
