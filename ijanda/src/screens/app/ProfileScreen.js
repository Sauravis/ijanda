import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText, Button, Screen } from '../../components/ui';
import { colors, radius, spacing } from '../../theme';

// Convierte "2025-05-30 12:34:56" (formato MySQL) en "30 de mayo de 2025".
function formatMemberSince(value) {
    if (!value) return null;
    const date = new Date(String(value).replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) return String(value);
    try {
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
        return String(value).slice(0, 10);
    }
}

function InfoRow({ icon, label, value }) {
    return (
        <View style={styles.infoRow}>
            <MaterialCommunityIcons name={icon} size={20} color={colors.primary} style={styles.infoIcon} />
            <View style={styles.infoText}>
                <AppText variant="caption" color="textMuted">
                    {label}
                </AppText>
                <AppText variant="body">{value}</AppText>
            </View>
        </View>
    );
}

/**
 * Perfil del usuario autenticado. Muestra solo los datos que la app ya guarda
 * al iniciar sesión (nombre, correo y fecha de alta) y permite cerrar sesión.
 */
export default function ProfileScreen({ setIsLoggedIn }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem('user')
            .then((json) => setUser(json ? JSON.parse(json) : null))
            .catch((e) => console.error('Error cargando el perfil:', e))
            .finally(() => setLoading(false));
    }, []);

    // Mismo cierre de sesión que Welcome: borra la sesión guardada y vuelve al flujo de acceso.
    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await AsyncStorage.removeItem('user');
            setIsLoggedIn(false);
        } catch (e) {
            console.error('Error al cerrar sesión:', e);
            setLoggingOut(false);
        }
    };

    if (loading) {
        return (
            <Screen edges={['left', 'right']} contentContainerStyle={styles.center}>
                <ActivityIndicator size="large" color={colors.primary} />
            </Screen>
        );
    }

    const initial = user?.username?.trim()?.charAt(0)?.toUpperCase() || '?';
    const memberSince = formatMemberSince(user?.registration_date);

    return (
        <Screen scroll edges={['left', 'right']}>
            <View style={styles.header}>
                <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    <AppText variant="h1" color="primary">
                        {initial}
                    </AppText>
                </View>
                <AppText variant="h1" align="center">
                    {user?.username || 'Usuario'}
                </AppText>
            </View>

            {user ? (
                <View style={styles.card}>
                    {user.email ? <InfoRow icon="email-outline" label="Correo electrónico" value={user.email} /> : null}
                    {user.email && memberSince ? <View style={styles.divider} /> : null}
                    {memberSince ? <InfoRow icon="calendar-blank-outline" label="Miembro desde" value={memberSince} /> : null}
                </View>
            ) : (
                <AppText variant="body" color="textMuted" align="center" style={styles.notice}>
                    No se pudieron cargar los datos del usuario.
                </AppText>
            )}

            <Button
                title="Cerrar sesión"
                variant="secondary"
                icon="logout"
                onPress={handleLogout}
                loading={loggingOut}
                style={styles.logout}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        alignItems: 'center',
        marginTop: spacing.md,
        marginBottom: spacing.xl,
    },
    avatar: {
        width: 88,
        height: 88,
        borderRadius: radius.pill,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    infoIcon: {
        marginRight: spacing.sm,
    },
    infoText: {
        flex: 1,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
    },
    notice: {
        marginVertical: spacing.md,
    },
    logout: {
        marginTop: spacing.xl,
    },
});
