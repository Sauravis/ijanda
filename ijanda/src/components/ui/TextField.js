import React, { forwardRef, useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, fontFamily, radius, spacing, touchTarget } from '../../theme';

/**
 * Campo de texto con etiqueta visible, icono opcional y mensaje de error.
 * Acepta todas las props de TextInput (value, onChangeText, secureTextEntry, keyboardType...).
 *
 * <TextField
 *   label="Correo electrónico"
 *   icon="email-outline"
 *   value={email}
 *   onChangeText={setEmail}
 *   error={errors.email}
 * />
 *
 * @param {string} label  Texto visible encima del campo (también se usa para accesibilidad).
 * @param {string} icon   Nombre de icono de MaterialCommunityIcons (opcional).
 * @param {string} error  Mensaje de error; si existe, el campo se marca en rojo.
 * @param {string} hint   Texto de ayuda bajo el campo cuando no hay error (opcional).
 * @param {node}   trailing  Elemento al final del campo, p. ej. un botón para mostrar la contraseña (opcional).
 */
const TextField = forwardRef(function TextField(
    { label, icon, error, hint, trailing, containerStyle, style, onFocus, onBlur, editable = true, ...inputProps },
    ref
) {
    const [focused, setFocused] = useState(false);

    const borderColor = error ? colors.error : focused ? colors.focus : colors.border;
    const iconColor = error ? colors.error : focused ? colors.primary : colors.textSubtle;

    return (
        <View style={[styles.container, containerStyle]}>
            {label ? (
                <AppText variant="label" color="text" style={styles.label}>
                    {label}
                </AppText>
            ) : null}

            <View
                style={[
                    styles.inputRow,
                    { borderColor, borderWidth: focused || error ? 1.5 : 1 },
                    !editable && styles.disabled,
                ]}
            >
                {icon ? (
                    <MaterialCommunityIcons name={icon} size={20} color={iconColor} style={styles.icon} />
                ) : null}

                <TextInput
                    ref={ref}
                    editable={editable}
                    placeholderTextColor={colors.textSubtle}
                    selectionColor={colors.primary}
                    cursorColor={colors.primary}
                    aria-label={inputProps['aria-label'] ?? inputProps.accessibilityLabel ?? label}
                    aria-disabled={!editable}
                    {...inputProps}
                    onFocus={(e) => {
                        setFocused(true);
                        onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        setFocused(false);
                        onBlur?.(e);
                    }}
                    style={[styles.input, style]}
                />

                {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
            </View>

            {error ? (
                <View style={styles.messageRow} aria-live="polite">
                    <MaterialCommunityIcons name="alert-circle-outline" size={14} color={colors.error} />
                    <AppText variant="bodySm" color="error" style={styles.messageText}>
                        {error}
                    </AppText>
                </View>
            ) : hint ? (
                <AppText variant="bodySm" color="textMuted" style={styles.hint}>
                    {hint}
                </AppText>
            ) : null}
        </View>
    );
});

export default TextField;

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.md,
    },
    label: {
        marginBottom: spacing.xs,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: touchTarget,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
    },
    icon: {
        marginRight: spacing.xs,
    },
    input: {
        flex: 1,
        minHeight: touchTarget,
        paddingVertical: spacing.sm,
        fontFamily: fontFamily.regular,
        fontSize: 16,
        color: colors.text,
        // En web, el borde de foco lo dibuja el propio componente.
        ...Platform.select({ web: { outlineStyle: 'none' }, default: {} }),
    },
    trailing: {
        marginLeft: spacing.xxs,
        marginRight: -spacing.xs, // el botón (44 px) llega casi al borde del campo
    },
    disabled: {
        backgroundColor: colors.surfaceAlt,
        opacity: 0.7,
    },
    messageRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xxs,
    },
    messageText: {
        marginLeft: spacing.xxs,
        flexShrink: 1,
    },
    hint: {
        marginTop: spacing.xxs,
    },
});
