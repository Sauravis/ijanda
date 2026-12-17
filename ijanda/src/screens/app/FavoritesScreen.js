import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import PlaceCard, { PLACE_GRID, PlaceCardSkeleton, getPlaceGridLayout } from '../../components/PlaceCard';
import { AppText, Button, Notice } from '../../components/ui';
import { useFavorites } from '../../context/FavoriteContext';
import { placesByIds } from '../../services/placeService';
import { colors, radius, spacing } from '../../theme';

/**
 * Lugares guardados como favoritos.
 *
 * Los datos de cada lugar se guardan en una caché local por id:
 * - Al quitar un favorito, la tarjeta desaparece sin volver a pedir nada a la API.
 * - Al añadir uno (desde otra pantalla), solo se piden los lugares que faltan.
 * El borrado lo hace FavoriteButton a través del contexto: una única petición DELETE.
 */
const FavoritesScreen = ({ navigation }) => {
    const { favoriteIds, loading: loadingFavorites } = useFavorites();
    const [placesById, setPlacesById] = useState({});
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [notice, setNotice] = useState(null);
    const hideNotice = useCallback(() => setNotice(null), []);

    const placesRef = useRef({}); // copia síncrona de placesById
    const inFlightRef = useRef(new Set()); // ids pedidos y aún sin respuesta

    const { width: windowWidth } = useWindowDimensions();
    const { columns, cardWidth, contentWidth } = getPlaceGridLayout(windowWidth);
    const sidePadding = (windowWidth - contentWidth) / 2;

    const fetchMissing = useCallback(async () => {
        const missing = favoriteIds.filter(
            id => !(id in placesRef.current) && !inFlightRef.current.has(id)
        );
        if (missing.length === 0) {
            if (inFlightRef.current.size === 0) setStatus('ready');
            return;
        }

        missing.forEach(id => inFlightRef.current.add(id));
        const hasCachedPlaces = Object.keys(placesRef.current).length > 0;
        if (!hasCachedPlaces) setStatus('loading');
        try {
            const data = await placesByIds(missing);
            const next = { ...placesRef.current };
            // Un id que la API ya no devuelve (lugar borrado) se marca como null
            // para no volver a pedirlo en cada cambio de favoritos.
            missing.forEach(id => {
                next[id] = null;
            });
            (Array.isArray(data) ? data : []).forEach(p => {
                next[p.id] = p;
            });
            placesRef.current = next;
            setPlacesById(next);
            setStatus('ready');
        } catch (error) {
            console.error('Error cargando lugares favoritos:', error);
            if (hasCachedPlaces) {
                setNotice('No se pudieron cargar algunos favoritos.');
                setStatus('ready');
            } else {
                setStatus('error');
            }
        } finally {
            missing.forEach(id => inFlightRef.current.delete(id));
        }
    }, [favoriteIds]);

    useEffect(() => {
        if (loadingFavorites) return;
        fetchMissing();
    }, [loadingFavorites, fetchMissing]);

    // Orden y contenido según los favoritos actuales; los quitados desaparecen al instante.
    const places = favoriteIds.map(id => placesById[id]).filter(Boolean);

    const openPlace = (place) => {
        navigation.navigate('PlaceScreen', { placeId: place.id });
    };

    const isLoading = loadingFavorites || (status === 'loading' && places.length === 0 && favoriteIds.length > 0);

    let content;
    if (isLoading) {
        content = (
            <View
                style={[styles.skeletons, { paddingHorizontal: sidePadding }]}
                aria-busy
                accessibilityLabel="Cargando favoritos"
            >
                {Array.from({ length: columns * 2 }, (_, i) => (
                    <PlaceCardSkeleton key={i} width={cardWidth} />
                ))}
            </View>
        );
    } else if (status === 'error' && places.length === 0) {
        content = (
            <View style={[styles.messageWrap, { paddingHorizontal: sidePadding }]}>
                <View style={styles.message}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={32} color={colors.textMuted} />
                    <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                        No se pudieron cargar tus favoritos.{'\n'}Comprueba tu conexión e inténtalo de nuevo.
                    </AppText>
                    <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={fetchMissing} />
                </View>
            </View>
        );
    } else {
        content = (
            <FlatList
                key={columns}
                data={places}
                keyExtractor={(item) => String(item.id)}
                numColumns={columns}
                columnWrapperStyle={columns > 1 ? { columnGap: PLACE_GRID.gap } : undefined}
                ItemSeparatorComponent={() => <View style={{ height: PLACE_GRID.gap }} />}
                contentContainerStyle={[styles.list, { paddingHorizontal: sidePadding }]}
                ListHeaderComponent={
                    places.length > 0 ? (
                        <AppText variant="caption" color="textMuted" style={styles.count}>
                            {places.length === 1 ? '1 lugar guardado' : `${places.length} lugares guardados`}
                        </AppText>
                    ) : null
                }
                ListEmptyComponent={
                    <View style={styles.message}>
                        <MaterialCommunityIcons name="heart-outline" size={32} color={colors.textMuted} />
                        <AppText variant="h3" align="center" style={styles.emptyTitle}>
                            Todavía no tienes favoritos
                        </AppText>
                        <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                            Pulsa el corazón de cualquier lugar para guardarlo aquí.
                        </AppText>
                        <Button
                            title="Explorar lugares"
                            variant="secondary"
                            icon="compass-outline"
                            fullWidth={false}
                            onPress={() => navigation.navigate('ExploreTab')}
                        />
                    </View>
                }
                renderItem={({ item }) => (
                    <PlaceCard
                        place={item}
                        width={cardWidth}
                        categoryLabel={item.category_name}
                        onPress={openPlace}
                        onFavoriteError={setNotice}
                    />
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
};

export default FavoritesScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    list: {
        flexGrow: 1,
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
        paddingTop: spacing.md + 28,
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
    emptyTitle: {
        marginTop: spacing.xs,
    },
    messageText: {
        marginTop: spacing.xs,
        marginBottom: spacing.md,
    },
});
