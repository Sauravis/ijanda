import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { placesByCategory } from '../../services/placeService';
import PlaceCard, { PLACE_GRID, PlaceCardSkeleton, getPlaceGridLayout } from '../../components/PlaceCard';
import { AppText, Button, Notice } from '../../components/ui';
import { colors, radius, spacing } from '../../theme';

/**
 * Lugares de una categoría. Una sola llamada a la API (GET /places?name=)
 * por categoría; los favoritos se leen del contexto, sin peticiones extra.
 */
export default function PlaceList({ route, navigation }) {
    const { category } = route.params;
    const [places, setPlaces] = useState([]);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [notice, setNotice] = useState(null);
    const hideNotice = useCallback(() => setNotice(null), []);

    const { width: windowWidth } = useWindowDimensions();
    const { columns, cardWidth, contentWidth } = getPlaceGridLayout(windowWidth);
    const sidePadding = (windowWidth - contentWidth) / 2;

    // El nombre de la categoría pasa a la cabecera (antes se repetía en el cuerpo).
    useLayoutEffect(() => {
        navigation.setOptions({ title: category });
    }, [navigation, category]);

    const loadPlaces = useCallback(async (isCancelled = () => false) => {
        setStatus('loading');
        try {
            const data = await placesByCategory(category.toLowerCase());
            if (isCancelled()) return;
            setPlaces(Array.isArray(data) ? data : []);
            setStatus('ready');
        } catch (error) {
            if (isCancelled()) return;
            console.error('Error cargando lugares:', error);
            setStatus('error');
        }
    }, [category]);

    useEffect(() => {
        let cancelled = false;
        loadPlaces(() => cancelled);
        return () => {
            cancelled = true;
        };
    }, [loadPlaces]);

    const openPlace = (place) => {
        navigation.navigate('PlaceScreen', { placeId: place.id });
    };

    let content;
    if (status === 'loading') {
        content = (
            <View
                style={[styles.skeletons, { paddingHorizontal: sidePadding }]}
                aria-busy
                accessibilityLabel={`Cargando lugares de ${category}`}
            >
                {Array.from({ length: columns * 2 }, (_, i) => (
                    <PlaceCardSkeleton key={i} width={cardWidth} />
                ))}
            </View>
        );
    } else if (status === 'error') {
        content = (
            <View style={[styles.messageWrap, { paddingHorizontal: sidePadding }]}>
                <View style={styles.message}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={32} color={colors.textMuted} />
                    <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                        No se pudieron cargar los lugares.{'\n'}Comprueba tu conexión e inténtalo de nuevo.
                    </AppText>
                    <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={() => loadPlaces()} />
                </View>
            </View>
        );
    } else {
        content = (
            <FlatList
                key={columns} // FlatList no admite cambiar numColumns en caliente
                data={places}
                keyExtractor={(item) => String(item.id)}
                numColumns={columns}
                columnWrapperStyle={columns > 1 ? { columnGap: PLACE_GRID.gap } : undefined}
                ItemSeparatorComponent={() => <View style={{ height: PLACE_GRID.gap }} />}
                contentContainerStyle={[styles.list, { paddingHorizontal: sidePadding }]}
                ListHeaderComponent={
                    places.length > 0 ? (
                        <AppText variant="caption" color="textMuted" style={styles.count}>
                            {places.length === 1 ? '1 lugar' : `${places.length} lugares`}
                        </AppText>
                    ) : null
                }
                ListEmptyComponent={
                    <View style={styles.message}>
                        <MaterialCommunityIcons name="map-search-outline" size={32} color={colors.textMuted} />
                        <AppText variant="body" color="textMuted" align="center" style={styles.messageTextLast}>
                            Todavía no hay lugares en esta categoría.
                        </AppText>
                    </View>
                }
                renderItem={({ item }) => (
                    <PlaceCard place={item} width={cardWidth} onPress={openPlace} onFavoriteError={setNotice} />
                )}
            />
        );
    }

    return (
        <View style={styles.container}>
            {content}
            <Notice message={notice} onHide={hideNotice} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    list: {
        paddingTop: spacing.md,
        paddingBottom: spacing.xxl,
    },
    count: {
        marginBottom: spacing.sm,
    },
    skeletons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: PLACE_GRID.gap,
        paddingTop: spacing.md + 28, // misma posición que las tarjetas bajo el contador
    },
    messageWrap: {
        paddingTop: spacing.xl,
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
    messageTextLast: {
        marginTop: spacing.xs,
    },
});
