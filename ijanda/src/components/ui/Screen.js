import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';

/**
 * Contenedor base de pantalla: respeta las zonas seguras (notch, barra de estado,
 * barra de gestos) y aplica el fondo crema de la app.
 *
 * @param {boolean} scroll   Envuelve el contenido en un ScrollView.
 * @param {boolean} padded   Aplica el margen horizontal/vertical estándar.
 * @param {Array}   edges    Bordes que respetan la zona segura. Por defecto
 *                           ['top', 'left', 'right']: en pantallas con cabecera de
 *                           navegación conviene pasar ['left', 'right'], y en pantallas
 *                           sin barra inferior añadir 'bottom'.
 * @param {string}  background  Color de fondo (por defecto, crema).
 */
export default function Screen({
    children,
    scroll = false,
    padded = true,
    edges = ['top', 'left', 'right'],
    background = colors.background,
    style,
    contentContainerStyle,
    keyboardShouldPersistTaps = 'handled',
    ...rest
}) {
    const paddingStyle = padded ? styles.padded : null;

    return (
        <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: background }, style]}>
            {scroll ? (
                <ScrollView
                    contentContainerStyle={[paddingStyle, styles.scrollContent, contentContainerStyle]}
                    keyboardShouldPersistTaps={keyboardShouldPersistTaps}
                    showsVerticalScrollIndicator={false}
                    {...rest}
                >
                    {children}
                </ScrollView>
            ) : (
                <View style={[styles.root, paddingStyle, contentContainerStyle]}>{children}</View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    padded: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    scrollContent: {
        flexGrow: 1,
    },
});
