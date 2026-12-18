import React from 'react';
import { ImageBackground, Platform, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText, PhotoScrim } from './ui';
import { colors, fontFamily, radius, shadows, spacing } from '../theme';
import { getCategoryPresentation } from '../constants/categories';

/**
 * Tarjeta fotográfica de categoría (cuadrícula de Explorar).
 * La foto e icono salen de constants/categories; el nombre, de la API.
 */
// En móvil, el nombre va en una sola línea y se reduce si no cabe (por ejemplo, con la
// fuente del sistema ampliada): si no, Android parte la palabra («Monumento-s»).
// En web se mantiene el ajuste a dos líneas, que no parte palabras.
const TITLE_FIT = Platform.OS === 'web'
    ? { numberOfLines: 2 }
    : { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.6 };

export default function CategoryCard({ name, width, onPress }) {
    const { icon, image } = getCategoryPresentation(name);
    const height = Math.round(width * 1.2); // proporción 5:6, algo vertical

    const content = (
        <>
            {/* Arriba, velo suave para el icono; abajo, oscuro para que el título se lea sobre fachadas blancas o cielo. */}
            <PhotoScrim stops={[[0, 0.15], [0.35, 0], [0.55, 0.55], [0.72, 0.8], [1, 0.9]]} />
            <View style={styles.iconBadge}>
                <MaterialCommunityIcons name={icon} size={18} color={colors.primary} />
            </View>
            <View style={styles.footer}>
                <AppText style={styles.title} {...TITLE_FIT}>
                    {name}
                </AppText>
                <View style={styles.cta}>
                    <AppText variant="caption" color="warmWhite" style={styles.ctaText}>
                        Ver lugares
                    </AppText>
                    <MaterialCommunityIcons name="arrow-right" size={14} color={colors.warmWhite} />
                </View>
            </View>
        </>
    );

    return (
        <Pressable
            onPress={onPress}
            role="button"
            aria-label={`${name}. Ver lugares`}
            style={({ pressed }) => [
                styles.card,
                { width, height },
                pressed && styles.pressed,
            ]}
        >
            {image ? (
                // ImageBackground solo traslada a la foto un ancho/alto explícito: con flex
                // la foto tomaría su tamaño original y "cover" mostraría solo una esquina.
                <ImageBackground
                    source={image}
                    resizeMode="cover"
                    style={[styles.fill, { width, height }]}
                    imageStyle={styles.image}
                >
                    {content}
                </ImageBackground>
            ) : (
                // Sin foto asignada: fondo oliva coherente con la marca.
                <View style={[styles.fill, styles.fallback]}>
                    <MaterialCommunityIcons
                        name={icon}
                        size={56}
                        color={colors.olive100}
                        style={styles.fallbackIcon}
                    />
                    {content}
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radius.lg,
        backgroundColor: colors.sand100,
        ...shadows.card,
    },
    pressed: {
        opacity: 0.92,
        transform: [{ scale: 0.98 }],
    },
    fill: {
        flex: 1,
        borderRadius: radius.lg,
        overflow: 'hidden',
    },
    image: {
        borderRadius: radius.lg,
    },
    fallback: {
        backgroundColor: colors.olive500,
    },
    fallbackIcon: {
        position: 'absolute',
        top: '30%',
        alignSelf: 'center',
    },
    iconBadge: {
        position: 'absolute',
        top: spacing.sm,
        left: spacing.sm,
        width: 36,
        height: 36,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(255, 252, 247, 0.92)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    footer: {
        position: 'absolute',
        left: spacing.sm,
        right: spacing.sm,
        bottom: spacing.sm,
    },
    title: {
        fontFamily: fontFamily.display,
        fontSize: 20,
        lineHeight: 24,
        color: colors.warmWhite,
    },
    cta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xxs,
    },
    ctaText: {
        marginRight: spacing.xxs,
    },
});
