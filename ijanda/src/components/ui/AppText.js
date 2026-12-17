import React from 'react';
import { Text } from 'react-native';
import { colors, typography } from '../../theme';

/**
 * Texto con la escala tipográfica de iJanda.
 *
 * <AppText variant="h1">Playas</AppText>
 * <AppText variant="bodySm" color="textMuted">Tarifa</AppText>
 *
 * @param {'display'|'h1'|'h2'|'h3'|'body'|'bodySm'|'label'|'caption'} variant
 * @param {string} color  Nombre de un color del tema (p. ej. 'textMuted') o un color directo.
 * @param {'auto'|'left'|'right'|'center'|'justify'} align
 */
export default function AppText({
    variant = 'body',
    color = 'text',
    align,
    style,
    children,
    ...rest
}) {
    const variantStyle = typography[variant] ?? typography.body;
    const resolvedColor = colors[color] ?? color;

    // Los títulos se marcan como encabezado para lectores de pantalla
    // (`role` funciona en iOS, Android y web desde React Native 0.71).
    const isHeading = variant === 'display' || variant === 'h1' || variant === 'h2';

    return (
        <Text
            role={isHeading ? 'heading' : undefined}
            {...rest}
            style={[variantStyle, { color: resolvedColor }, align && { textAlign: align }, style]}
        >
            {children}
        </Text>
    );
}
