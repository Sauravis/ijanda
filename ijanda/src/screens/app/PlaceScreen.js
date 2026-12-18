import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { place as getPlace } from '../../services/placeService';
import FavoriteButton from '../../components/FavoriteButton';
import PhotoCredit from '../../components/PhotoCredit';
import { AppText, Button, Notice, Screen } from '../../components/ui';
import { colors, fontFamily, radius, spacing } from '../../theme';
import { getPlaceImage, getPlaceImageCredit } from '../../utils/placeImage';
import { getCategoryPresentation } from '../../constants/categories';

const CONTENT_MAX_WIDTH = 720;

/**
 * Ficha de un lugar. Una sola llamada a la API (GET /place?id=), que devuelve:
 * id, name, description, location, image, category_id y category_name.
 * La API responde [] si el lugar no existe.
 */
export default function PlaceScreen({ route, navigation }) {
    const { placeId } = route.params;
    const [placeData, setPlaceData] = useState(null);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'notFound' | 'error'
    const [notice, setNotice] = useState(null);
    const hideNotice = useCallback(() => setNotice(null), []);

    const { width, height: windowHeight } = useWindowDimensions();
    // Foto a todo el ancho, 4:3 en móvil y limitada en pantallas grandes.
    const photoHeight = Math.round(Math.min(width * 0.75, windowHeight * 0.5, 480));

    const loadPlace = useCallback(async (isCancelled = () => false) => {
        setStatus('loading');
        try {
            const data = await getPlace(placeId);
            if (isCancelled()) return;
            if (!data || Array.isArray(data) || !data.id) {
                setPlaceData(null);
                setStatus('notFound');
                return;
            }
            setPlaceData(data);
            setStatus('ready');
        } catch (error) {
            if (isCancelled()) return;
            console.error('Error cargando el lugar:', error);
            setStatus('error');
        }
    }, [placeId]);

    useEffect(() => {
        let cancelled = false;
        loadPlace(() => cancelled);
        return () => {
            cancelled = true;
        };
    }, [loadPlace]);

    // El nombre ya es el título grande de la ficha: la cabecera no lo repite,
    // pero se usa como título de la pestaña del navegador en web.
    useLayoutEffect(() => {
        navigation.setOptions({ title: placeData?.name ?? '', headerTitle: '' });
    }, [navigation, placeData?.name]);

    let content;
    if (status === 'loading') {
        content = (
            <View aria-busy accessibilityLabel="Cargando lugar">
                <View style={[styles.photo, styles.skeletonPhoto, { height: photoHeight }]} />
                <View style={styles.sheet}>
                    <View style={styles.inner}>
                        <View style={[styles.skeletonLine, { width: 110, height: 28, borderRadius: radius.pill }]} />
                        <View style={[styles.skeletonLine, { width: '75%', height: 30, marginTop: spacing.md }]} />
                        <View style={[styles.skeletonLine, { width: '50%', height: 16, marginTop: spacing.sm }]} />
                        <View style={[styles.skeletonLine, { width: '100%', height: 14, marginTop: spacing.xl }]} />
                        <View style={[styles.skeletonLine, { width: '92%', height: 14, marginTop: spacing.xs }]} />
                        <View style={[styles.skeletonLine, { width: '60%', height: 14, marginTop: spacing.xs }]} />
                    </View>
                </View>
            </View>
        );
    } else if (status === 'error' || status === 'notFound') {
        const isError = status === 'error';
        content = (
            <View style={styles.messageWrap}>
                <View style={styles.message}>
                    <MaterialCommunityIcons
                        name={isError ? 'alert-circle-outline' : 'map-marker-question-outline'}
                        size={32}
                        color={colors.textMuted}
                    />
                    <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                        {isError
                            ? 'No se pudo cargar este lugar.\nComprueba tu conexión e inténtalo de nuevo.'
                            : 'Este lugar no existe o ya no está disponible.'}
                    </AppText>
                    {isError ? (
                        <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={() => loadPlace()} />
                    ) : (
                        <Button title="Volver" variant="secondary" icon="arrow-left" fullWidth={false} onPress={() => navigation.goBack()} />
                    )}
                </View>
            </View>
        );
    } else {
        // Foto de la columna image o, si está vacía, la aprobada para este lugar en credits.json; null si no hay.
        const image = getPlaceImage(placeData.image, placeData.id);
        const credit = image ? getPlaceImageCredit(placeData.image, placeData.id) : null;
        const categoryIcon = getCategoryPresentation(placeData.category_name).icon;

        content = (
            <>
                <View style={[styles.photo, { height: photoHeight }]}>
                    {image ? (
                        // Tamaño explícito: sin él, la foto tomaría su tamaño original.
                        <Image
                            source={image}
                            resizeMode="cover"
                            style={{ width, height: photoHeight }}
                            role="img"
                            aria-label={
                                credit?.illustrative
                                    ? `Imagen ilustrativa para ${placeData.name}: ${credit.subject}`
                                    : `Fotografía de ${placeData.name}`
                            }
                        />
                    ) : (
                        // Mismo recurso alternativo que las tarjetas del listado.
                        <View style={styles.fallback}>
                            <MaterialCommunityIcons name="image-off-outline" size={48} color={colors.olive100} />
                            <AppText variant="bodySm" color="warmWhite" style={styles.fallbackText}>
                                Sin fotografía disponible
                            </AppText>
                        </View>
                    )}
                    {credit?.illustrative ? (
                        // La foto no es de este lugar: se avisa sobre la propia imagen (el detalle, en los créditos).
                        <View style={styles.illustrativeBadge} aria-hidden>
                            <AppText style={styles.illustrativeBadgeText}>Imagen ilustrativa</AppText>
                        </View>
                    ) : null}
                    <FavoriteButton
                        placeId={placeData.id}
                        placeName={placeData.name}
                        onError={setNotice}
                        style={styles.favorite}
                    />
                </View>

                <View style={styles.sheet}>
                    <View style={styles.inner}>
                        {placeData.category_name ? (
                            <View style={styles.chip}>
                                <MaterialCommunityIcons name={categoryIcon} size={16} color={colors.primary} />
                                <AppText style={styles.chipText}>{placeData.category_name}</AppText>
                            </View>
                        ) : null}

                        <AppText variant="h1" style={styles.title}>
                            {placeData.name}
                        </AppText>

                        {placeData.location ? (
                            <View style={styles.locationRow}>
                                <MaterialCommunityIcons
                                    name="map-marker-outline"
                                    size={20}
                                    color={colors.olive500}
                                    style={styles.locationIcon}
                                />
                                <AppText variant="body" color="textMuted" style={styles.location}>
                                    {placeData.location}
                                </AppText>
                            </View>
                        ) : null}

                        {placeData.description ? (
                            <View style={styles.section}>
                                <AppText variant="h3" role="heading" style={styles.sectionTitle}>
                                    Descripción
                                </AppText>
                                <AppText variant="body" style={styles.description}>
                                    {placeData.description}
                                </AppText>
                            </View>
                        ) : null}

                        {credit ? <PhotoCredit credit={credit} style={styles.credit} /> : null}
                    </View>
                </View>
            </>
        );
    }

    return (
        <View style={styles.root}>
            <Screen scroll padded={false} edges={['left', 'right']}>
                {content}
            </Screen>
            <Notice message={notice} onHide={hideNotice} />
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.background,
    },
    photo: {
        width: '100%',
        overflow: 'hidden',
        backgroundColor: colors.sand100,
    },
    skeletonPhoto: {
        backgroundColor: colors.sand100,
    },
    skeletonLine: {
        borderRadius: radius.sm,
        backgroundColor: colors.sand100,
    },
    fallback: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.olive500,
    },
    fallbackText: {
        marginTop: spacing.xs,
    },
    favorite: {
        position: 'absolute',
        top: spacing.md,
        right: spacing.md,
    },
    illustrativeBadge: {
        position: 'absolute',
        top: spacing.md,
        left: spacing.md,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(35, 38, 30, 0.72)',
    },
    illustrativeBadgeText: {
        fontFamily: fontFamily.semibold,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textOnDark,
    },
    // Hoja crema que se solapa con la foto, como en Explorar.
    sheet: {
        marginTop: -radius.lg,
        borderTopLeftRadius: radius.lg,
        borderTopRightRadius: radius.lg,
        backgroundColor: colors.background,
        paddingTop: spacing.xl,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    inner: {
        width: '100%',
        maxWidth: CONTENT_MAX_WIDTH,
        alignSelf: 'center',
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs + 2,
        borderRadius: radius.pill,
        backgroundColor: colors.primarySoft,
    },
    chipText: {
        marginLeft: spacing.xxs + 2,
        fontFamily: fontFamily.semibold,
        fontSize: 13,
        lineHeight: 18,
        color: colors.primary,
    },
    title: {
        marginTop: spacing.sm,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: spacing.xs,
    },
    locationIcon: {
        marginTop: 2,
    },
    location: {
        flex: 1,
        marginLeft: spacing.xxs + 2,
    },
    section: {
        marginTop: spacing.xl,
        paddingTop: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    sectionTitle: {
        marginBottom: spacing.xs,
    },
    description: {
        lineHeight: 26,
        maxWidth: 640, // ~70 caracteres por línea: lectura cómoda en pantallas anchas
    },
    // Créditos de la foto: discretos, al final de la ficha.
    credit: {
        marginTop: spacing.xl,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        maxWidth: 640,
    },
    messageWrap: {
        paddingTop: spacing.xl,
        paddingHorizontal: spacing.lg,
        width: '100%',
        maxWidth: CONTENT_MAX_WIDTH + spacing.lg * 2,
        alignSelf: 'center',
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
