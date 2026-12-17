import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius, spacing, touchTarget } from '../../theme';

const VARIANTS = {
    primary: {
        background: colors.primary,
        backgroundPressed: colors.primaryPressed,
        border: colors.primary,
        text: colors.onPrimary,
    },
    secondary: {
        background: colors.transparent,
        backgroundPressed: colors.primarySoft,
        border: colors.primary,
        text: colors.primary,
    },
    ghost: {
        background: colors.transparent,
        backgroundPressed: colors.primarySoft,
        border: colors.transparent,
        text: colors.primary,
    },
    // Variantes para colocar sobre fotografías oscurecidas.
    light: {
        background: colors.warmWhite,
        backgroundPressed: colors.primarySoft,
        border: colors.warmWhite,
        text: colors.primary,
    },
    outlineLight: {
        background: 'rgba(35, 38, 30, 0.25)',
        backgroundPressed: 'rgba(35, 38, 30, 0.5)',
        border: colors.warmWhite,
        text: colors.warmWhite,
    },
};

/**
 * Botón de iJanda.
 *
 * <Button title="Entrar" onPress={...} />
 * <Button title="Crear cuenta" variant="ghost" />
 * <Button title="Guardar" loading={isSaving} icon="heart-outline" />
 *
 * @param {'primary'|'secondary'|'ghost'|'light'|'outlineLight'} variant
 *        light y outlineLight son para botones sobre fotografías oscurecidas.
 * @param {boolean} loading    Muestra un indicador y bloquea pulsaciones repetidas.
 * @param {string}  icon       Nombre de icono de MaterialCommunityIcons (opcional).
 * @param {boolean} fullWidth  Ocupa todo el ancho disponible (por defecto, true).
 */
export default function Button({
    title,
    onPress,
    variant = 'primary',
    loading = false,
    disabled = false,
    icon,
    fullWidth = true,
    style,
    accessibilityLabel,
    accessibilityHint,
    testID,
}) {
    const v = VARIANTS[variant] ?? VARIANTS.primary;
    const isDisabled = disabled || loading;

    return (
        <Pressable
            onPress={onPress}
            disabled={isDisabled}
            // Props ARIA estándar: React Native las traduce en iOS/Android y react-native-web en web.
            role="button"
            aria-label={accessibilityLabel ?? title}
            aria-disabled={isDisabled}
            aria-busy={loading}
            accessibilityHint={accessibilityHint}
            testID={testID}
            style={({ pressed }) => [
                styles.base,
                {
                    backgroundColor: pressed ? v.backgroundPressed : v.background,
                    borderColor: v.border,
                },
                fullWidth ? styles.fullWidth : styles.inline,
                isDisabled && !loading && styles.disabled,
                style,
            ]}
        >
            <View style={styles.content}>
                {loading ? (
                    <ActivityIndicator size="small" color={v.text} />
                ) : (
                    <>
                        {icon ? (
                            <MaterialCommunityIcons
                                name={icon}
                                size={20}
                                color={v.text}
                                style={styles.icon}
                            />
                        ) : null}
                        <AppText variant="label" color={v.text} numberOfLines={1}>
                            {title}
                        </AppText>
                    </>
                )}
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        minHeight: touchTarget,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullWidth: {
        alignSelf: 'stretch',
    },
    inline: {
        alignSelf: 'flex-start',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    icon: {
        marginRight: spacing.xs,
    },
    disabled: {
        opacity: 0.5,
    },
});
