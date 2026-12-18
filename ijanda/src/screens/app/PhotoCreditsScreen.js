import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import PhotoCredit from '../../components/PhotoCredit';
import { AppText, Screen } from '../../components/ui';
import { colors, radius, spacing } from '../../theme';
import { getAllImageCredits } from '../../utils/placeImage';
import { getCategoryNameByKey } from '../../constants/categories';

const CONTENT_MAX_WIDTH = 720;
const THUMB_WIDTH = 96;
const THUMB_HEIGHT = 72;

// Todo sale de assets/images/credits.json (vía assets/imageMap.js): solo las
// fotos verificadas, con sus créditos y los sitios de la app donde aparecen.
const CREDITS = getAllImageCredits();

/** Dónde se ve cada foto, a partir de place_id/place_name y app_uses. */
function usagesOf(credit) {
    const out = [];
    for (const use of credit.app_uses ?? []) {
        if (use === 'hero') out.push('Portada, inicio de sesión y cabecera de Explorar');
        else if (use === 'profile_banner') out.push('Cabecera de Perfil');
        else if (use.startsWith('category:')) {
            out.push(`Tarjeta de la categoría ${getCategoryNameByKey(use.slice('category:'.length))} en Explorar`);
        }
    }
    if (credit.place_name) {
        out.push(`Ficha de ${credit.place_name} y su tarjeta en listados, búsqueda y favoritos`);
    }
    return out;
}

function CreditItem({ credit }) {
    const title = credit.place_name ?? credit.title;
    const usages = usagesOf(credit);
    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Image
                    source={credit.source}
                    resizeMode="cover"
                    style={styles.thumb}
                    role="img"
                    aria-label={`Miniatura de la fotografía: ${title}`}
                />
                <View style={styles.headerText}>
                    <AppText variant="h3" role="heading" aria-level={2}>
                        {title}
                    </AppText>
                </View>
            </View>

            {usages.length ? (
                <View style={styles.usages}>
                    <AppText variant="caption" color="textMuted">
                        Dónde aparece
                    </AppText>
                    {usages.map((text) => (
                        <View key={text} style={styles.usageRow}>
                            <View style={styles.bullet} aria-hidden />
                            <AppText variant="bodySm" style={styles.usageText}>
                                {text}
                            </AppText>
                        </View>
                    ))}
                </View>
            ) : null}

            <PhotoCredit credit={credit} label={`Créditos de la fotografía: ${title}`} style={styles.credit} />
        </View>
    );
}

/**
 * Créditos de todas las fotografías con licencia que muestra iJanda (fichas,
 * portada, categorías y perfil). Se abre desde Perfil.
 */
export default function PhotoCreditsScreen() {
    return (
        <View style={styles.root}>
            <Screen scroll padded={false} edges={['left', 'right']}>
                <View style={styles.inner}>
                    <AppText variant="body" style={styles.intro}>
                        Las fotografías de iJanda proceden de Wikimedia Commons. Para cada una se indican su
                        autor, su licencia, el enlace a la página original y los cambios realizados.
                    </AppText>
                    <AppText variant="bodySm" color="textMuted" style={styles.count}>
                        {CREDITS.length === 1 ? '1 fotografía' : `${CREDITS.length} fotografías`}
                    </AppText>

                    {CREDITS.map((credit) => (
                        <CreditItem key={credit.key} credit={credit} />
                    ))}
                </View>
            </Screen>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.background,
    },
    inner: {
        width: '100%',
        maxWidth: CONTENT_MAX_WIDTH + spacing.lg * 2,
        alignSelf: 'center',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    intro: {
        maxWidth: 640,
    },
    count: {
        marginTop: spacing.xs,
        marginBottom: spacing.md,
    },
    card: {
        marginTop: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    thumb: {
        width: THUMB_WIDTH,
        height: THUMB_HEIGHT,
        borderRadius: radius.sm,
        backgroundColor: colors.sand100,
    },
    headerText: {
        flex: 1,
        marginLeft: spacing.md,
    },
    usages: {
        marginTop: spacing.md,
    },
    usageRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: spacing.xxs,
    },
    bullet: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginTop: 7,
        marginRight: spacing.xs,
        backgroundColor: colors.olive500,
    },
    usageText: {
        flex: 1,
    },
    credit: {
        marginTop: spacing.md,
        paddingTop: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
});
