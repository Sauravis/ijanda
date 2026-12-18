import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../../services/authService';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText, Button, ConfirmDialog, PhotoScrim, Screen } from '../../components/ui';
import { useFavorites } from '../../context/FavoriteContext';
import { colors, fontFamily, radius, spacing } from '../../theme';
import { MONTHS, formatDate, parseISODate } from '../../utils/dates';
import { getImageForUse } from '../../utils/placeImage';

// Foto decorativa de la cabecera (uso «profile_banner» en credits.json; ahora, Torre del Tajo).
const BANNER_IMAGE = getImageForUse('profile_banner');
const BANNER_HEIGHT = 150;
const AVATAR_SIZE = 96;
const CONTENT_MAX_WIDTH = 560;

function InfoRow({ icon, label, value }) {
    return (
        <View style={styles.infoRow}>
            <View style={styles.infoIcon} aria-hidden>
                <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.infoText}>
                <AppText variant="caption" color="textMuted">
                    {label}
                </AppText>
                <AppText variant="body" selectable>
                    {value}
                </AppText>
            </View>
        </View>
    );
}

function SectionTitle({ children }) {
    return (
        <AppText variant="h3" role="heading" style={styles.sectionTitle}>
            {children}
        </AppText>
    );
}

/**
 * Perfil del usuario autenticado. Solo muestra los datos que la app guarda al
 * iniciar sesión (nombre, correo y fecha de alta) y el número de favoritos del
 * contexto, sin llamadas extra a la API. El cierre de sesión pide confirmación.
 */
export default function ProfileScreen({ navigation, setIsLoggedIn }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState(null);

    const { favoriteIds, loading: loadingFavorites } = useFavorites();
    const { width: windowWidth } = useWindowDimensions();

    useEffect(() => {
        AsyncStorage.getItem('user')
            .then((json) => setUser(json ? JSON.parse(json) : null))
            .catch((e) => console.error('Error cargando el perfil:', e))
            .finally(() => setLoading(false));
    }, []);

    // Cierra la sesión en el servidor y la borra del dispositivo; vuelve al flujo de acceso.
    const handleLogout = async () => {
        setLoggingOut(true);
        setLogoutError(null);
        try {
            await logout();
            setIsLoggedIn(false);
        } catch (e) {
            console.error('Error al cerrar sesión:', e);
            setLogoutError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
            setLoggingOut(false);
        }
    };

    const openPhotoCredits = () => navigation.navigate('PhotoCreditsScreen');
    const openFavorites = () => navigation.navigate('FavoritesTab', { screen: 'FavoritesScreen' });

    const username = user?.username?.trim();
    const initial = username ? username.charAt(0).toUpperCase() : '?';
    const registered = parseISODate(user?.registration_date);
    const memberSince = registered ? `${MONTHS[registered.month]} de ${registered.year}` : null;
    const registeredLong = formatDate(user?.registration_date);

    const favoritesCount = favoriteIds.length;
    const favoritesText = loadingFavorites
        ? 'Cargando…'
        : favoritesCount === 0
            ? 'Aún no has guardado ningún lugar'
            : favoritesCount === 1
                ? '1 lugar guardado'
                : `${favoritesCount} lugares guardados`;

    return (
        <View style={styles.root}>
            <Screen scroll padded={false} edges={['left', 'right']}>
                {/* ---------- Cabecera con fotografía ---------- */}
                <View style={styles.banner} aria-hidden>
                    {BANNER_IMAGE ? (
                        <Image
                            source={BANNER_IMAGE}
                            resizeMode="cover"
                            style={{ width: windowWidth, height: BANNER_HEIGHT }}
                        />
                    ) : null}
                    <PhotoScrim stops={[[0, 0.15], [0.5, 0.3], [1, 0.65]]} />
                </View>

                <View style={styles.inner}>
                    <View style={styles.identity}>
                        <View style={styles.avatar} aria-hidden>
                            {loading ? null : <AppText style={styles.avatarText}>{initial}</AppText>}
                        </View>

                        {loading ? (
                            <View aria-busy accessibilityLabel="Cargando perfil" style={styles.skeletonWrap}>
                                <View style={[styles.skeletonLine, { width: 180, height: 28 }]} />
                                <View style={[styles.skeletonLine, { width: 150, height: 24, marginTop: spacing.sm }]} />
                            </View>
                        ) : (
                            <>
                                <AppText variant="h1" align="center">
                                    {username || 'Usuario'}
                                </AppText>
                                {memberSince ? (
                                    <View style={styles.chip}>
                                        <MaterialCommunityIcons name="leaf" size={14} color={colors.primary} />
                                        <AppText style={styles.chipText}>Miembro desde {memberSince}</AppText>
                                    </View>
                                ) : null}
                            </>
                        )}
                    </View>

                    {!loading && !user ? (
                        <View style={styles.message}>
                            <MaterialCommunityIcons name="account-alert-outline" size={28} color={colors.textMuted} />
                            <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                                No se pudieron cargar los datos del usuario.
                            </AppText>
                        </View>
                    ) : null}

                    {!loading && user ? (
                        <>
                            <SectionTitle>Tu cuenta</SectionTitle>
                            <View style={styles.card}>
                                {username ? <InfoRow icon="account-outline" label="Nombre de usuario" value={username} /> : null}
                                {user.email ? (
                                    <>
                                        <View style={styles.divider} />
                                        <InfoRow icon="email-outline" label="Correo electrónico" value={user.email} />
                                    </>
                                ) : null}
                                {registeredLong ? (
                                    <>
                                        <View style={styles.divider} />
                                        <InfoRow icon="calendar-check-outline" label="Fecha de alta" value={registeredLong} />
                                    </>
                                ) : null}
                            </View>

                            <SectionTitle>Tu actividad</SectionTitle>
                            <Pressable
                                onPress={openFavorites}
                                role="button"
                                aria-label={`Favoritos: ${favoritesText}. Ver favoritos`}
                                style={({ pressed }) => [styles.card, styles.activityRow, pressed && styles.rowPressed]}
                            >
                                <View style={styles.activityIcon} aria-hidden>
                                    <MaterialCommunityIcons name="heart" size={20} color={colors.accent} />
                                </View>
                                <View style={styles.infoText}>
                                    <AppText variant="label">Favoritos</AppText>
                                    <AppText variant="bodySm" color="textMuted">
                                        {favoritesText}
                                    </AppText>
                                </View>
                                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} aria-hidden />
                            </Pressable>
                        </>
                    ) : null}

                    {!loading ? (
                        <>
                            <SectionTitle>Sobre iJanda</SectionTitle>
                            <Pressable
                                onPress={openPhotoCredits}
                                role="button"
                                aria-label="Créditos de las fotografías: autores y licencias de las imágenes. Ver créditos"
                                style={({ pressed }) => [styles.card, styles.activityRow, pressed && styles.rowPressed]}
                            >
                                <View style={styles.infoIcon} aria-hidden>
                                    <MaterialCommunityIcons name="camera-outline" size={20} color={colors.primary} />
                                </View>
                                <View style={styles.infoText}>
                                    <AppText variant="label">Créditos de las fotografías</AppText>
                                    <AppText variant="bodySm" color="textMuted">
                                        Autores y licencias de las imágenes
                                    </AppText>
                                </View>
                                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} aria-hidden />
                            </Pressable>

                            <SectionTitle>Sesión</SectionTitle>
                            <Button
                                title="Cerrar sesión"
                                variant="secondary"
                                icon="logout"
                                onPress={() => {
                                    setLogoutError(null);
                                    setConfirmOpen(true);
                                }}
                            />
                            <AppText variant="bodySm" color="textMuted" align="center" style={styles.sessionHint}>
                                Se cerrará la sesión en este dispositivo.
                            </AppText>
                        </>
                    ) : null}
                </View>
            </Screen>

            <ConfirmDialog
                visible={confirmOpen}
                title="¿Cerrar sesión?"
                message="Para volver a usar iJanda en este dispositivo tendrás que iniciar sesión de nuevo."
                confirmLabel="Cerrar sesión"
                confirmIcon="logout"
                cancelLabel="Cancelar"
                loading={loggingOut}
                error={logoutError}
                onConfirm={handleLogout}
                onCancel={() => setConfirmOpen(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.background,
    },
    banner: {
        height: BANNER_HEIGHT,
        overflow: 'hidden',
        backgroundColor: colors.olive700, // visible mientras carga la foto
    },
    inner: {
        width: '100%',
        maxWidth: CONTENT_MAX_WIDTH + spacing.lg * 2,
        alignSelf: 'center',
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    identity: {
        alignItems: 'center',
        marginTop: -AVATAR_SIZE / 2,
    },
    avatar: {
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        borderWidth: 4,
        borderColor: colors.background,
        marginBottom: spacing.sm,
    },
    avatarText: {
        fontFamily: fontFamily.display,
        fontSize: 40,
        lineHeight: 48,
        color: colors.onPrimary,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xs,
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
    skeletonWrap: {
        alignItems: 'center',
    },
    skeletonLine: {
        borderRadius: radius.sm,
        backgroundColor: colors.surfaceAlt,
    },
    sectionTitle: {
        marginTop: spacing.xl,
        marginBottom: spacing.sm,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: spacing.md,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    infoIcon: {
        width: 36,
        height: 36,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primarySoft,
        marginRight: spacing.sm,
    },
    infoText: {
        flex: 1,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginLeft: 36 + spacing.sm,
    },
    activityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 64,
        paddingVertical: spacing.sm,
    },
    rowPressed: {
        backgroundColor: colors.surfaceAlt,
    },
    activityIcon: {
        width: 36,
        height: 36,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.sand100,
        marginRight: spacing.sm,
    },
    message: {
        alignItems: 'center',
        marginTop: spacing.lg,
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    messageText: {
        marginTop: spacing.xs,
    },
    sessionHint: {
        marginTop: spacing.xs,
    },
});
