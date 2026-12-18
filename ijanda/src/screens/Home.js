import React, { useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, PhotoScrim } from '../components/ui';
import { colors, fontFamily, radius, spacing, typography } from '../theme';
import { HERO_IMAGE } from '../constants/categories';
import { coverWithFocalPoint } from '../utils/imageLayout';

const CONTENT_MAX_WIDTH = 480;

// Sombra suave del texto sobre la foto: permite un velo más ligero sin perder legibilidad.
const TEXT_SHADOW = Platform.select({
    web: { textShadow: '0 1px 10px rgba(35, 38, 30, 0.55)' },
    default: { textShadowColor: 'rgba(35, 38, 30, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 10 },
});

// Portada sin sesión: fotografía de La Janda a pantalla completa y acceso a la cuenta.
export default function Home({ navigation }) {
    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();
    const window = useWindowDimensions();
    const [size, setSize] = useState({ width: window.width, height: window.height });
    const [contentHeight, setContentHeight] = useState(null);

    const imageFrame = coverWithFocalPoint(size.width, size.height, HERO_IMAGE);

    // Velo: algo de sombra arriba (barra de estado) y mucha desde un poco por encima
    // del texto hasta abajo. Se coloca según dónde quede el texto en cada pantalla:
    // en móviles bajos el texto sube hacia el cielo, que es la zona más clara.
    // El texto va pegado abajo: su borde superior es el alto total menos el margen inferior
    // y el alto del bloque (en web, onLayout solo avisa de cambios de tamaño, no de posición).
    const bottomPadding = insets.bottom + spacing.xxl;
    const contentTop = contentHeight == null ? null : size.height - bottomPadding - contentHeight;
    const textStart = contentTop == null ? 0.55 : Math.min(Math.max(contentTop / size.height, 0.2), 0.8);
    const fadeStart = Math.max(textStart - 0.15, 0.12);
    // Velo ligero para que la foto del atardecer conserve su luz; el texto lleva además una sombra suave.
    const scrimStops = [[0, 0.3], [Math.min(0.2, fadeStart - 0.01), 0.02], [fadeStart, 0.1], [textStart, 0.5], [1, 0.72]];

    return (
        <View
            style={styles.root}
            onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                if (width !== size.width || height !== size.height) setSize({ width, height });
            }}
        >
            <StatusBar style={isFocused ? 'light' : 'dark'} />

            <Image
                source={HERO_IMAGE.source}
                style={[styles.image, imageFrame]}
                resizeMode="cover"
                role="img"
                aria-label={HERO_IMAGE.label}
            />
            <PhotoScrim stops={scrimStops} />

            <ScrollView
                style={StyleSheet.absoluteFill}
                contentContainerStyle={[
                    styles.scrollContent,
                    {
                        paddingTop: insets.top + spacing.xl,
                        paddingBottom: bottomPadding,
                        paddingLeft: insets.left + spacing.xl,
                        paddingRight: insets.right + spacing.xl,
                    },
                ]}
                showsVerticalScrollIndicator={false}
            >
                <View
                    style={styles.content}
                    onLayout={(e) => {
                        const h = Math.round(e.nativeEvent.layout.height);
                        if (h !== contentHeight) setContentHeight(h);
                    }}
                >
                    <View style={styles.kickerRow}>
                        <View style={styles.brandMark} aria-hidden>
                            <MaterialCommunityIcons name="map-marker" size={14} color={colors.primary} />
                        </View>
                        <AppText variant="caption" color="warmWhite" style={styles.shadowed}>
                            La Janda · Cádiz
                        </AppText>
                    </View>

                    <AppText variant="display" color="warmWhite" style={styles.title}>
                        iJanda
                    </AppText>

                    {/* Lema: misma letra que h2, pero no es un encabezado para lectores de pantalla. */}
                    <AppText variant="body" color="warmWhite" style={styles.tagline}>
                        Vive La Janda.
                    </AppText>
                    <AppText variant="body" color="warmWhite" style={[styles.subtitle, styles.shadowed]}>
                        Explora. Descubre. Disfruta.
                    </AppText>

                    <View style={styles.actions}>
                        <Button
                            title="Iniciar sesión"
                            icon="login"
                            variant="light"
                            onPress={() => navigation.navigate('Auth', { mode: 'login' })}
                        />
                        <Button
                            title="Crear cuenta"
                            icon="account-plus-outline"
                            variant="outlineLight"
                            onPress={() => navigation.navigate('Auth', { mode: 'register' })}
                            style={styles.secondaryAction}
                        />
                    </View>

                    {/* Enlace discreto a los créditos (autor y licencia de las fotos), sin sesión. */}
                    <Pressable
                        onPress={() => navigation.navigate('PhotoCreditsScreen')}
                        role="link"
                        aria-label="Créditos de las fotografías"
                        style={({ pressed }) => [styles.creditsLink, pressed && styles.creditsLinkPressed]}
                    >
                        <MaterialCommunityIcons name="camera-outline" size={16} color={colors.warmWhite} aria-hidden />
                        <AppText color="warmWhite" style={styles.creditsLinkText}>
                            Créditos de las fotografías
                        </AppText>
                    </Pressable>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        overflow: 'hidden',
        backgroundColor: colors.olive900, // visible mientras carga la foto
    },
    image: {
        position: 'absolute',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'flex-end',
    },
    content: {
        width: '100%',
        maxWidth: CONTENT_MAX_WIDTH,
        alignSelf: 'center',
    },
    kickerRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    brandMark: {
        width: 24,
        height: 24,
        borderRadius: radius.pill,
        backgroundColor: colors.warmWhite,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.xs,
    },
    shadowed: TEXT_SHADOW,
    title: {
        ...TEXT_SHADOW,
        fontFamily: fontFamily.display,
        fontSize: 56,
        lineHeight: 64,
        marginTop: spacing.xs,
    },
    tagline: {
        ...TEXT_SHADOW,
        ...typography.h2,
        marginTop: spacing.xxs,
    },
    subtitle: {
        marginTop: spacing.xxs,
    },
    actions: {
        marginTop: spacing.xxl,
    },
    secondaryAction: {
        marginTop: spacing.sm,
    },
    creditsLink: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'center',
        minHeight: 44,
        marginTop: spacing.md,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.pill,
    },
    creditsLinkPressed: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
    },
    creditsLinkText: {
        ...TEXT_SHADOW,
        marginLeft: spacing.xxs,
        fontFamily: fontFamily.medium,
        fontSize: 14,
        lineHeight: 20,
        textDecorationLine: 'underline',
    },
});
