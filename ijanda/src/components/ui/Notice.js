import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius, shadows, spacing } from '../../theme';

/**
 * Aviso breve flotante en la parte inferior de la pantalla.
 * Sustituye a Alert.alert, que en web no muestra nada.
 * Los lectores de pantalla lo anuncian (role="alert").
 *
 * <Notice message={error} onHide={() => setError(null)} />
 *
 * @param {string|null} message  Texto del aviso; null lo oculta.
 * @param {number} duration      Milisegundos antes de ocultarse solo.
 */
export default function Notice({ message, onHide, duration = 4000 }) {
    useEffect(() => {
        if (!message) return undefined;
        const timer = setTimeout(() => onHide?.(), duration);
        return () => clearTimeout(timer);
    }, [message, duration, onHide]);

    if (!message) return null;

    return (
        <View style={styles.wrap}>
            <View style={styles.notice} role="alert" aria-live="assertive">
                <MaterialCommunityIcons name="alert-circle-outline" size={20} color={colors.warmWhite} />
                <AppText variant="bodySm" color="warmWhite" style={styles.text}>
                    {message}
                </AppText>
                <Pressable
                    onPress={onHide}
                    role="button"
                    aria-label="Cerrar aviso"
                    hitSlop={8}
                    style={styles.close}
                >
                    <MaterialCommunityIcons name="close" size={18} color={colors.warmWhite} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        position: 'absolute',
        left: spacing.lg,
        right: spacing.lg,
        bottom: spacing.md,
        alignItems: 'center',
        pointerEvents: 'box-none', // en estilo: la prop está obsoleta en react-native-web
    },
    notice: {
        flexDirection: 'row',
        alignItems: 'center',
        maxWidth: 560,
        width: '100%',
        paddingVertical: spacing.sm,
        paddingLeft: spacing.md,
        paddingRight: spacing.xs,
        borderRadius: radius.md,
        backgroundColor: colors.ink,
        ...shadows.raised,
    },
    text: {
        flex: 1,
        marginHorizontal: spacing.xs,
    },
    close: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
