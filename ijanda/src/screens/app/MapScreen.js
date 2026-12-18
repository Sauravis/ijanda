import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { allPlaces } from '../../services/placeService';
import PlacesMap from '../../components/map/PlacesMap';
import { AppText, Button } from '../../components/ui';
import { colors, radius, spacing } from '../../theme';
import { MAP_USER_AGENT_APP_NAME } from '../../constants/map';
import { getMapPlaces } from '../../utils/geo';

// A partir de este ancho la leyenda pasa a un panel lateral.
const SIDE_PANEL_FROM = 900;
const SIDE_PANEL_WIDTH = 320;

const placesLabel = (n) =>
    n === 1 ? '1 lugar con ubicación verificada' : `${n} lugares con ubicación verificada`;

// Ajustes de la WebView en Android/iOS (en web no se usan). La política de teselas de
// OpenStreetMap exige que las peticiones identifiquen la aplicación: se añade
// «iJanda/<versión>» al User-Agent por defecto de la WebView, sin sustituirlo.
const MAP_WEBVIEW_PROPS = {
    style: { flex: 1 },
    applicationNameForUserAgent: MAP_USER_AGENT_APP_NAME,
    // El mapa gestiona sus propios gestos: la WebView no debe desplazarse ni rebotar.
    scrollEnabled: false,
    bounces: false,
    overScrollMode: 'never',
};

// Muestra de la leyenda: misma forma que el marcador del mapa (PlacesMap.css).
function LegendSwatch({ precision }) {
    return (
        <View
            aria-hidden
            style={[styles.swatch, precision === 'exact' ? styles.swatchExact : styles.swatchApproximate]}
        >
            {precision === 'approximate' ? <View style={styles.swatchCenter} /> : null}
        </View>
    );
}

const LEGEND_ITEMS = [
    { precision: 'exact', title: 'Ubicación exacta', text: 'El punto marca el propio lugar.' },
    { precision: 'approximate', title: 'Ubicación aproximada', text: 'Zonas amplias, como una playa: el punto marca su centro.' },
];

// compact: en móvil, las dos muestras en una fila y una sola nota, para dejar
// la mayor parte de la pantalla al mapa. En el panel lateral se explica cada una.
function Legend({ count, compact }) {
    return (
        <View>
            <View role="status" aria-live="polite">
                <AppText variant="caption" color="textMuted" style={styles.count}>
                    {placesLabel(count)}
                </AppText>
            </View>
            <View role="list" aria-label="Leyenda del mapa" style={compact ? styles.legendRow : styles.legendList}>
                {LEGEND_ITEMS.map((item) => (
                    <View key={item.precision} role="listitem" style={styles.legendItem}>
                        <LegendSwatch precision={item.precision} />
                        <View style={compact ? styles.legendTextCompact : styles.legendText}>
                            <AppText variant="label">{item.title}</AppText>
                            {compact ? null : (
                                <AppText variant="bodySm" color="textMuted">
                                    {item.text}
                                </AppText>
                            )}
                        </View>
                    </View>
                ))}
            </View>
            <AppText variant="bodySm" color="textMuted" style={styles.note}>
                {compact
                    ? 'Las ubicaciones aproximadas marcan el centro de zonas amplias, como una playa.'
                    : 'Pulsa un punto para ver la ficha del lugar.'}
            </AppText>
        </View>
    );
}

/**
 * Mapa de los lugares que tienen coordenadas. Usa los mismos datos que la búsqueda
 * (allPlaces, con caché de sesión) y abre la ficha existente (PlaceScreen).
 */
export default function MapScreen({ navigation }) {
    const [places, setPlaces] = useState([]);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [tilesFailed, setTilesFailed] = useState(false);
    const [mapKey, setMapKey] = useState(0); // cambiarlo vuelve a crear el mapa

    const { width } = useWindowDimensions();
    const sidePanel = width >= SIDE_PANEL_FROM;

    const load = useCallback(async (isCancelled = () => false) => {
        setStatus('loading');
        try {
            const result = await allPlaces();
            if (isCancelled()) return;
            setPlaces(getMapPlaces(result.places));
            setStatus('ready');
        } catch (error) {
            if (isCancelled()) return;
            console.error('Error cargando lugares para el mapa:', error);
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

    const placeIds = useMemo(() => new Set(places.map((p) => p.id)), [places]);

    // Llega desde el mapa (en Android/iOS, desde la WebView): solo se aceptan ids
    // de lugares que se están mostrando.
    const openPlace = useCallback(
        (id) => {
            const placeId = Number(id);
            if (!placeIds.has(placeId)) return;
            navigation.navigate('PlaceScreen', { placeId });
        },
        [navigation, placeIds]
    );

    const openUrl = useCallback((url) => {
        if (typeof url !== 'string' || !url.startsWith('https://')) return;
        Linking.openURL(url).catch((error) => console.warn('No se pudo abrir el enlace:', error));
    }, []);

    const onTilesError = useCallback(() => setTilesFailed(true), []);

    const retryTiles = () => {
        setTilesFailed(false);
        setMapKey((k) => k + 1);
    };

    // ---------- Estados ----------

    if (status !== 'ready' || places.length === 0) {
        let message;
        if (status === 'loading') {
            message = (
                <View style={styles.message} aria-busy accessibilityLabel="Cargando el mapa">
                    <ActivityIndicator color={colors.primary} />
                    <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                        Cargando el mapa…
                    </AppText>
                </View>
            );
        } else if (status === 'error') {
            message = (
                <View style={styles.message}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={32} color={colors.textMuted} />
                    <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                        No se pudieron cargar los lugares.{'\n'}Comprueba tu conexión e inténtalo de nuevo.
                    </AppText>
                    <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={() => load()} />
                </View>
            );
        } else {
            message = (
                <View style={styles.message}>
                    <MaterialCommunityIcons name="map-marker-off-outline" size={32} color={colors.textMuted} />
                    <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                        Todavía no hay lugares con ubicación verificada.
                    </AppText>
                </View>
            );
        }
        return <View style={[styles.container, styles.centered]}>{message}</View>;
    }

    return (
        <View style={[styles.container, sidePanel && styles.row]}>
            <View style={[styles.panel, sidePanel ? styles.panelSide : styles.panelTop]}>
                <Legend count={places.length} compact={!sidePanel} />
                {/* Aviso en el panel y no sobre el mapa, para no tapar sus controles. */}
                {tilesFailed ? (
                    <View style={styles.tilesError} role="alert">
                        <AppText variant="bodySm" style={styles.tilesErrorText}>
                            No se pudo cargar el fondo del mapa. Comprueba tu conexión.
                        </AppText>
                        <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={retryTiles} />
                    </View>
                ) : null}
            </View>

            <View style={styles.mapArea}>
                <PlacesMap
                    key={mapKey}
                    places={places}
                    onOpenPlace={openPlace}
                    onOpenUrl={openUrl}
                    onTilesError={onTilesError}
                    dom={MAP_WEBVIEW_PROPS}
                />
            </View>
        </View>
    );
}

const SWATCH = 22;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    row: {
        flexDirection: 'row',
    },
    centered: {
        justifyContent: 'center',
        padding: spacing.md,
    },
    panel: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
    },
    panelTop: {
        paddingHorizontal: spacing.md,
        paddingTop: spacing.sm,
        paddingBottom: spacing.xs,
        borderBottomWidth: 1,
    },
    panelSide: {
        width: SIDE_PANEL_WIDTH,
        padding: spacing.lg,
        borderRightWidth: 1,
    },
    count: {
        marginBottom: spacing.xs,
    },
    legendList: {
        gap: spacing.xs,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    legendText: {
        flex: 1,
        marginLeft: spacing.sm,
    },
    legendRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: spacing.lg,
        rowGap: spacing.xxs,
    },
    legendTextCompact: {
        marginLeft: spacing.xs,
    },
    swatch: {
        width: SWATCH,
        height: SWATCH,
        borderRadius: SWATCH / 2,
        marginTop: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    swatchExact: {
        backgroundColor: colors.primary,
        borderWidth: 3,
        borderColor: colors.surfaceAlt,
    },
    swatchApproximate: {
        backgroundColor: colors.surface,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: colors.primary,
    },
    swatchCenter: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.primary,
    },
    note: {
        marginTop: spacing.xs,
    },
    mapArea: {
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        // En web el mapa ocupa esta zona con position: absolute (PlacesMap.css).
        minHeight: 0,
    },
    tilesError: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: spacing.sm,
        marginTop: spacing.sm,
        marginBottom: spacing.xs,
        padding: spacing.sm,
        paddingLeft: spacing.md,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceAlt,
        borderWidth: 1,
        borderColor: colors.borderStrong,
    },
    tilesErrorText: {
        flex: 1,
        minWidth: 180,
    },
    message: {
        alignItems: 'center',
        alignSelf: 'center',
        width: '100%',
        maxWidth: 480,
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
