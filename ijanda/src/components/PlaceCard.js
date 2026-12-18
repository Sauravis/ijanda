import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from './ui';
import FavoriteButton from './FavoriteButton';
import { colors, fontFamily, radius, shadows, spacing } from '../theme';
import { getPlaceImage, getPlaceImageCredit } from '../utils/placeImage';

const IMAGE_RATIO = 10 / 16; // foto apaisada 16:10

/**
 * Tarjeta de lugar para listados (categoría y favoritos).
 * Solo muestra datos de la API: foto (columna image o, si está vacía, la aprobada
 * para el lugar en credits.json), nombre, localidad y, si se indica, la categoría.
 * Si la foto es ilustrativa (no es de ese lugar), lo indica sobre la imagen.
 *
 * El corazón es hermano del botón principal, no hijo: así no se anidan botones
 * (no válido en web) y pulsarlo no abre la ficha.
 *
 * @param {object}  place          { id, name, location, image }
 * @param {number}  width          Ancho de la tarjeta.
 * @param {string}  categoryLabel  Categoría a mostrar (útil en Favoritos).
 * @param {(place) => void} onPress
 * @param {(message: string) => void} onFavoriteError
 */
export default function PlaceCard({ place, width, categoryLabel, onPress, onFavoriteError }) {
    const image = getPlaceImage(place.image, place.id);
    const illustrative = image ? getPlaceImageCredit(place.image, place.id)?.illustrative === true : false;
    const imageHeight = Math.round(width * IMAGE_RATIO);
    const name = place.location ? `${place.name}, ${place.location}` : place.name;
    const label = `${name}. ${illustrative ? 'Imagen ilustrativa. ' : ''}Ver ficha`;

    return (
        <View style={[styles.card, { width }]}>
            <Pressable
                onPress={() => onPress(place)}
                role="button"
                aria-label={label}
                style={({ pressed }) => [styles.inner, pressed && styles.pressed]}
            >
                <View style={[styles.media, { height: imageHeight }]}>
                    {image ? (
                        // Tamaño explícito: sin él, la foto tomaría su tamaño original.
                        <Image
                            source={image}
                            resizeMode="cover"
                            style={{ width, height: imageHeight }}
                            aria-hidden
                        />
                    ) : (
                        <View style={styles.fallback}>
                            <MaterialCommunityIcons name="image-off-outline" size={40} color={colors.olive100} />
                        </View>
                    )}
                    {illustrative ? (
                        <View style={styles.illustrativeBadge}>
                            <AppText style={styles.illustrativeBadgeText}>Imagen ilustrativa</AppText>
                        </View>
                    ) : null}
                    {categoryLabel ? (
                        <View style={styles.chip}>
                            <AppText style={styles.chipText} numberOfLines={1}>
                                {categoryLabel}
                            </AppText>
                        </View>
                    ) : null}
                </View>

                <View style={styles.body}>
                    <AppText style={styles.title} numberOfLines={2}>
                        {place.name}
                    </AppText>
                    {place.location ? (
                        <View style={styles.locationRow}>
                            <MaterialCommunityIcons name="map-marker-outline" size={16} color={colors.olive500} />
                            <AppText variant="bodySm" color="textMuted" numberOfLines={1} style={styles.location}>
                                {place.location}
                            </AppText>
                        </View>
                    ) : null}
                </View>
            </Pressable>

            <FavoriteButton
                placeId={place.id}
                placeName={place.name}
                onError={onFavoriteError}
                style={styles.favorite}
            />
        </View>
    );
}

// Rejilla compartida por los listados: 1 columna en móvil, 2 en tableta, 3 en pantallas anchas.
export const PLACE_GRID = {
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 1000,
};

export function getPlaceGridLayout(windowWidth) {
    const content = Math.min(windowWidth, PLACE_GRID.maxWidth) - PLACE_GRID.padding * 2;
    const columns = content >= 860 ? 3 : content >= 540 ? 2 : 1;
    const cardWidth = Math.floor((content - PLACE_GRID.gap * (columns - 1)) / columns);
    return { columns, cardWidth, contentWidth: content };
}

/** Hueco de carga con la misma forma que la tarjeta. */
export function PlaceCardSkeleton({ width }) {
    return (
        <View style={[styles.skeleton, { width }]}>
            <View style={[styles.skeletonMedia, { height: Math.round(width * IMAGE_RATIO) }]} />
            <View style={styles.body}>
                <View style={[styles.skeletonLine, { width: '70%', height: 18 }]} />
                <View style={[styles.skeletonLine, { width: '45%', height: 12, marginTop: spacing.xs }]} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    skeleton: {
        borderRadius: radius.lg,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
    },
    skeletonMedia: {
        backgroundColor: colors.sand100,
    },
    skeletonLine: {
        borderRadius: radius.sm,
        backgroundColor: colors.sand100,
    },
    card: {
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        ...shadows.card,
    },
    inner: {
        flexGrow: 1, // en filas de 2–3 columnas, todas las tarjetas igualan su altura
        borderRadius: radius.lg,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
    },
    pressed: {
        opacity: 0.92,
    },
    media: {
        backgroundColor: colors.sand100,
        overflow: 'hidden',
    },
    fallback: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.olive500,
    },
    chip: {
        position: 'absolute',
        left: spacing.sm,
        top: spacing.sm,
        maxWidth: '65%',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderRadius: radius.pill,
        backgroundColor: colors.primarySoft,
    },
    chipText: {
        fontFamily: fontFamily.semibold,
        fontSize: 12,
        lineHeight: 16,
        color: colors.primary,
    },
    body: {
        paddingHorizontal: spacing.md,
        paddingTop: spacing.sm,
        paddingBottom: spacing.md,
    },
    title: {
        fontFamily: fontFamily.display,
        fontSize: 20,
        lineHeight: 26,
        color: colors.text,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xxs,
    },
    location: {
        flex: 1,
        marginLeft: spacing.xxs,
    },
    illustrativeBadge: {
        position: 'absolute',
        left: spacing.sm,
        bottom: spacing.sm,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(35, 38, 30, 0.72)',
    },
    illustrativeBadgeText: {
        fontFamily: fontFamily.semibold,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textOnDark,
    },
    favorite: {
        position: 'absolute',
        top: spacing.xs,
        right: spacing.xs,
        ...shadows.card,
    },
});
