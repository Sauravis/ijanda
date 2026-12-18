import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import CategoryCard from './CategoryCard';
import { AppText, Button } from './ui';
import { colors, radius, spacing } from '../theme';
import { categories as getCategories } from '../services/placeService';

const COLUMNS = 2;
const GAP = spacing.sm;

/**
 * Cuadrícula de categorías en dos columnas. Carga las categorías reales de la API
 * y muestra estados de carga, error (con reintento) y vacío.
 *
 * Se renderiza con Views (no FlatList) porque vive dentro del ScrollView de Explorar
 * y solo hay unas pocas categorías.
 */
const CategoryGrid = ({ onSelectCategory }) => {
    const [categories, setCategories] = useState([]);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [width, setWidth] = useState(0);

    const fetchCategories = useCallback(async () => {
        setStatus('loading');
        try {
            const data = await getCategories();
            setCategories(Array.isArray(data) ? data : []);
            setStatus('ready');
        } catch (err) {
            console.error('Error cargando categorías:', err);
            setStatus('error');
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // Redondeo hacia abajo: con el ancho exacto (fraccionario en Android), el redondeo a
    // píxeles puede hacer que dos tarjetas y el hueco sumen algo más que la fila, y la
    // segunda tarjeta salte a la línea siguiente (una sola columna a medio ancho).
    const cardWidth = width > 0 ? Math.floor((width - GAP * (COLUMNS - 1)) / COLUMNS) : 0;

    let body = null;
    if (width === 0) {
        body = null; // esperando a medir el ancho disponible
    } else if (status === 'loading') {
        body = (
            <View style={styles.grid} aria-busy accessibilityLabel="Cargando categorías">
                {Array.from({ length: 6 }, (_, i) => (
                    <View key={i} style={[styles.skeleton, { width: cardWidth, height: Math.round(cardWidth * 1.2) }]} />
                ))}
            </View>
        );
    } else if (status === 'error') {
        body = (
            <View style={styles.message}>
                <MaterialCommunityIcons name="alert-circle-outline" size={32} color={colors.textMuted} />
                <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                    No se pudieron cargar las categorías.{'\n'}Comprueba tu conexión e inténtalo de nuevo.
                </AppText>
                <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={fetchCategories} />
            </View>
        );
    } else if (categories.length === 0) {
        body = (
            <View style={styles.message}>
                <MaterialCommunityIcons name="compass-outline" size={32} color={colors.textMuted} />
                <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                    Todavía no hay categorías disponibles.
                </AppText>
            </View>
        );
    } else {
        body = (
            <View style={styles.grid}>
                {categories.map((item) => (
                    <CategoryCard
                        key={String(item.id)}
                        name={item.name}
                        width={cardWidth}
                        onPress={() => onSelectCategory(item.name)}
                    />
                ))}
            </View>
        );
    }

    return (
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.container}>
            {body}
        </View>
    );
};

export default CategoryGrid;

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: GAP,
        rowGap: GAP,
    },
    skeleton: {
        borderRadius: radius.lg,
        backgroundColor: colors.sand100,
    },
    message: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    messageText: {
        marginTop: spacing.xs,
        marginBottom: spacing.md,
    },
});
