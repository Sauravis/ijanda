import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { allPlaces } from '../../services/placeService';
import PlaceCard, { PLACE_GRID, PlaceCardSkeleton, getPlaceGridLayout } from '../../components/PlaceCard';
import { AppText, Button, FilterChip, Notice, TextField } from '../../components/ui';
import { colors, radius, spacing, touchTarget } from '../../theme';
import { MUNICIPALITIES } from '../../constants/municipalities';
import { filterPlaces, getMunicipalities } from '../../utils/search';

// A partir de este ancho de contenido los chips se reparten en varias líneas;
// por debajo, cada grupo es una fila con desplazamiento horizontal.
const WRAP_CHIPS_FROM = 600;

const placesLabel = (n) => (n === 1 ? '1 lugar' : `${n} lugares`);
const byName = (a, b) => String(a.name).localeCompare(String(b.name), 'es', { sensitivity: 'base' });

/**
 * Búsqueda de lugares por nombre o localidad, con filtros de categoría y municipio.
 * Los datos se piden una vez (allPlaces, con caché de sesión) y se filtran en el dispositivo.
 */
export default function SearchScreen({ navigation }) {
    const [data, setData] = useState(null); // { categories, places }
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [query, setQuery] = useState('');
    const [categoryId, setCategoryId] = useState(null);
    const [municipality, setMunicipality] = useState(null);
    const [notice, setNotice] = useState(null);
    const hideNotice = useCallback(() => setNotice(null), []);

    const { width: windowWidth } = useWindowDimensions();
    const { columns, cardWidth, contentWidth } = getPlaceGridLayout(windowWidth);
    const sidePadding = (windowWidth - contentWidth) / 2;
    const wrapChips = contentWidth >= WRAP_CHIPS_FROM;

    const load = useCallback(async (isCancelled = () => false) => {
        setStatus('loading');
        try {
            const result = await allPlaces();
            if (isCancelled()) return;
            setData({
                categories: result.categories,
                places: result.places.map((p) => ({ ...p, municipalities: getMunicipalities(p.location) })),
            });
            setStatus('ready');
        } catch (error) {
            if (isCancelled()) return;
            console.error('Error cargando lugares para la búsqueda:', error);
            setStatus('error');
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        load(() => cancelled);
        return () => {
            cancelled = true;
        };
    }, [load]);

    // Solo se ofrecen municipios que tengan algún lugar.
    const municipalityOptions = useMemo(() => {
        if (!data) return [];
        return MUNICIPALITIES.map((m) => m.name).filter((name) =>
            data.places.some((p) => p.municipalities.includes(name))
        );
    }, [data]);

    const withoutMunicipality = useMemo(
        () => (data ? data.places.filter((p) => p.municipalities.length === 0).length : 0),
        [data]
    );

    const results = useMemo(() => {
        if (!data) return [];
        return filterPlaces(data.places, { query, categoryId, municipality }).sort(byName);
    }, [data, query, categoryId, municipality]);

    const hasFilters = query.trim() !== '' || categoryId != null || municipality != null;
    const clearFilters = () => {
        setQuery('');
        setCategoryId(null);
        setMunicipality(null);
    };

    const openPlace = (place) => navigation.navigate('PlaceScreen', { placeId: place.id });

    // ---------- Piezas ----------

    const clearQueryButton = query ? (
        <Pressable onPress={() => setQuery('')} role="button" aria-label="Borrar búsqueda" style={styles.clearButton}>
            <MaterialCommunityIcons name="close-circle" size={20} color={colors.textMuted} />
        </Pressable>
    ) : null;

    const chipGroup = (label, options, selected, onSelect) => {
        const chips = options.map((o) => (
            <FilterChip
                key={o.key}
                label={o.label}
                selected={selected === o.value}
                onPress={() => onSelect(o.value)}
            />
        ));
        return (
            <View style={styles.group}>
                <AppText variant="caption" color="textMuted" style={styles.groupLabel}>
                    {label}
                </AppText>
                {wrapChips ? (
                    <View role="radiogroup" aria-label={label} style={styles.chipsWrap}>
                        {chips}
                    </View>
                ) : (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        // La fila llega hasta los bordes de la pantalla.
                        style={{ marginHorizontal: -sidePadding }}
                        contentContainerStyle={[styles.chipsRow, { paddingHorizontal: sidePadding }]}
                    >
                        <View role="radiogroup" aria-label={label} style={styles.chipsRowInner}>
                            {chips}
                        </View>
                    </ScrollView>
                )}
            </View>
        );
    };

    const searchField = (
        <TextField
            label="Buscar por nombre o localidad"
            icon="magnify"
            placeholder="Por ejemplo: playa, Vejer…"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            enterKeyHint="search"
            trailing={clearQueryButton}
            containerStyle={styles.searchField}
        />
    );

    const filters = data ? (
        <>
            {chipGroup(
                'Categoría',
                [{ key: 'all', label: 'Todas', value: null }].concat(
                    data.categories.map((c) => ({ key: String(c.id), label: c.name, value: Number(c.id) }))
                ),
                categoryId,
                setCategoryId
            )}
            {chipGroup(
                'Municipio',
                [{ key: 'all', label: 'Todos', value: null }].concat(
                    municipalityOptions.map((m) => ({ key: m, label: m, value: m }))
                ),
                municipality,
                setMunicipality
            )}
            {withoutMunicipality > 0 ? (
                <AppText variant="bodySm" color="textMuted" style={styles.note}>
                    Los lugares sin un municipio de La Janda reconocido solo aparecen con «Todos».
                </AppText>
            ) : null}
        </>
    ) : null;

    const summary = (
        <View style={styles.summary}>
            <View role="status" aria-live="polite" style={styles.summaryText}>
                <AppText variant="caption" color="textMuted">
                    {status === 'ready' ? placesLabel(results.length) : ''}
                </AppText>
            </View>
            {hasFilters && results.length > 0 ? (
                <Button title="Quitar filtros" variant="ghost" icon="filter-remove-outline" fullWidth={false} onPress={clearFilters} style={styles.clearFilters} />
            ) : null}
        </View>
    );

    const mapButton = (
        <Button
            title="Ver mapa"
            variant="secondary"
            icon="map-outline"
            fullWidth={false}
            onPress={() => navigation.navigate('MapScreen')}
            style={styles.mapButton}
        />
    );

    const header = (
        <View>
            {searchField}
            {mapButton}
            {filters}
            {status === 'ready' ? summary : null}
        </View>
    );

    // ---------- Estados ----------

    let content;
    if (status === 'loading' || status === 'error') {
        content = (
            <ScrollView
                contentContainerStyle={[styles.list, { paddingHorizontal: sidePadding }]}
                keyboardShouldPersistTaps="handled"
            >
                {header}
                {status === 'loading' ? (
                    <View style={styles.skeletons} aria-busy accessibilityLabel="Cargando lugares">
                        {Array.from({ length: columns * 2 }, (_, i) => (
                            <PlaceCardSkeleton key={i} width={cardWidth} />
                        ))}
                    </View>
                ) : (
                    <View style={styles.message}>
                        <MaterialCommunityIcons name="alert-circle-outline" size={32} color={colors.textMuted} />
                        <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                            No se pudieron cargar los lugares.{'\n'}Comprueba tu conexión e inténtalo de nuevo.
                        </AppText>
                        <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={() => load()} />
                    </View>
                )}
            </ScrollView>
        );
    } else {
        content = (
            <FlatList
                key={columns} // FlatList no admite cambiar numColumns en caliente
                data={results}
                keyExtractor={(item) => String(item.id)}
                numColumns={columns}
                columnWrapperStyle={columns > 1 ? { columnGap: PLACE_GRID.gap } : undefined}
                ItemSeparatorComponent={() => <View style={{ height: PLACE_GRID.gap }} />}
                contentContainerStyle={[styles.list, { paddingHorizontal: sidePadding }]}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                ListHeaderComponent={header}
                ListEmptyComponent={
                    <View style={styles.message}>
                        <MaterialCommunityIcons name="map-search-outline" size={32} color={colors.textMuted} />
                        <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                            No hay lugares con estos filtros.{'\n'}Prueba con otra búsqueda o quita algún filtro.
                        </AppText>
                        <Button title="Quitar filtros" variant="secondary" icon="filter-remove-outline" fullWidth={false} onPress={clearFilters} />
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
    searchField: {
        marginBottom: spacing.sm,
    },
    mapButton: {
        marginBottom: spacing.md,
    },
    clearButton: {
        width: touchTarget - 4,
        height: touchTarget - 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    group: {
        marginBottom: spacing.md,
    },
    groupLabel: {
        marginBottom: spacing.xs,
    },
    chipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.xs,
    },
    chipsRow: {
        flexGrow: 0,
    },
    chipsRowInner: {
        flexDirection: 'row',
        gap: spacing.xs,
    },
    note: {
        marginTop: -spacing.xs,
        marginBottom: spacing.md,
    },
    summary: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: touchTarget,
        marginBottom: spacing.xs,
    },
    summaryText: {
        flexShrink: 1,
    },
    clearFilters: {
        paddingHorizontal: spacing.sm,
        marginRight: -spacing.sm,
    },
    skeletons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: PLACE_GRID.gap,
        paddingTop: spacing.sm,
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
