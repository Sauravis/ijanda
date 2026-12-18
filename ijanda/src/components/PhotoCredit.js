import React from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from './ui';
import { colors, fontFamily, radius, spacing } from '../theme';

function openExternal(url) {
    Linking.openURL(url).catch((error) => console.warn('No se pudo abrir el enlace:', error));
}

/** Enlace externo discreto (mismo estilo que «Web oficial» en la agenda). */
function CreditLink({ url, label, accessibleLabel }) {
    return (
        <Pressable
            onPress={() => openExternal(url)}
            role="link"
            aria-label={`${accessibleLabel} (se abre fuera de iJanda)`}
            style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}
        >
            <AppText style={styles.linkText}>{label}</AppText>
            <MaterialCommunityIcons name="open-in-new" size={14} color={colors.primary} style={styles.linkIcon} />
        </Pressable>
    );
}

/**
 * Créditos de una foto (autor, licencia, página original y modificaciones), tal como
 * figuran en assets/images/credits.json a través de assets/imageMap.js. Si la foto es
 * ilustrativa (no es del lugar, evento o establecimiento concreto), lo indica primero.
 * Se usa en la ficha de cada lugar y en la pantalla «Créditos de las fotografías».
 */
export default function PhotoCredit({ credit, label = 'Créditos de la fotografía', style }) {
    return (
        <View style={style} role="group" aria-label={label}>
            {credit.illustrative ? (
                // Foto genérica: se dice expresamente y se describe lo que muestra en realidad.
                <AppText variant="bodySm" style={styles.illustrative}>
                    {credit.illustrative_note} Muestra: {credit.subject}.
                </AppText>
            ) : null}
            <AppText variant="bodySm" color="textMuted">
                Foto: {credit.author}
            </AppText>
            <View style={styles.links}>
                {credit.license_url ? (
                    <CreditLink
                        url={credit.license_url}
                        label={credit.license}
                        accessibleLabel={`Licencia ${credit.license}`}
                    />
                ) : (
                    <AppText variant="bodySm" color="textMuted" style={styles.plain}>
                        {credit.license}
                    </AppText>
                )}
                <CreditLink
                    url={credit.source_url}
                    label="Original en Wikimedia Commons"
                    accessibleLabel="Ver la fotografía original en Wikimedia Commons"
                />
            </View>
            {credit.modifications ? (
                <AppText variant="bodySm" color="textMuted" style={styles.note}>
                    {credit.modifications}
                </AppText>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    links: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        marginLeft: -spacing.sm, // alinea el texto del primer enlace con «Foto:»
    },
    link: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 44,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.pill,
    },
    linkPressed: {
        backgroundColor: colors.primarySoft,
    },
    linkText: {
        fontFamily: fontFamily.semibold,
        fontSize: 14,
        lineHeight: 20,
        color: colors.primary,
        textDecorationLine: 'underline',
    },
    linkIcon: {
        marginLeft: spacing.xxs,
    },
    plain: {
        paddingHorizontal: spacing.sm,
    },
    note: {
        fontSize: 13,
        lineHeight: 18,
    },
    illustrative: {
        marginBottom: spacing.xs,
        fontFamily: fontFamily.semibold,
        color: colors.text,
    },
});
