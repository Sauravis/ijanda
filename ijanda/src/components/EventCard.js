import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from './ui';
import { colors, fontFamily, radius, shadows, spacing } from '../theme';
import { capitalize, dateParts, formatLongDate } from '../utils/dates';

/**
 * Tarjeta de evento. Solo usa los campos de GET /events:
 * name, description, date y place_name. Los eventos no tienen imagen ni hora.
 *
 * @param {object}  event
 * @param {boolean} isPast    Fecha anterior a hoy → etiqueta «Finalizado».
 * @param {number}  width
 * @param {(event) => void} onPress  Muestra el día del evento en el calendario.
 */
export default function EventCard({ event, isPast, width, onPress }) {
    const parts = dateParts(event.date);
    const longDate = formatLongDate(event.date);

    const label = [
        event.name,
        longDate || 'sin fecha',
        event.place_name ? `en ${event.place_name}` : null,
        isPast ? 'finalizado' : null,
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <Pressable
            onPress={() => onPress?.(event)}
            disabled={!parts}
            role="button"
            aria-label={parts ? `${label}. Ver en el calendario` : label}
            style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
        >
            <View style={[styles.dateBlock, isPast && styles.dateBlockPast]} aria-hidden>
                {parts ? (
                    <>
                        <AppText style={styles.dateDay}>{parts.day}</AppText>
                        <AppText style={styles.dateMonth}>{parts.month}</AppText>
                        <AppText style={styles.dateYear}>{parts.year}</AppText>
                    </>
                ) : (
                    <MaterialCommunityIcons name="calendar-question" size={28} color={colors.primary} />
                )}
            </View>

            <View style={styles.body}>
                {isPast ? (
                    <View style={styles.badge}>
                        <AppText style={styles.badgeText}>Finalizado</AppText>
                    </View>
                ) : null}

                <AppText style={styles.title}>{event.name}</AppText>

                {longDate ? (
                    <AppText variant="bodySm" color="textMuted" style={styles.longDate}>
                        {capitalize(longDate)}
                    </AppText>
                ) : null}

                {event.description ? (
                    <AppText variant="bodySm" style={styles.description}>
                        {event.description}
                    </AppText>
                ) : null}

                {event.place_name ? (
                    <View style={styles.placeRow}>
                        <MaterialCommunityIcons name="map-marker-outline" size={16} color={colors.olive500} />
                        <AppText variant="bodySm" color="textMuted" style={styles.place}>
                            {event.place_name}
                        </AppText>
                    </View>
                ) : null}
            </View>
        </Pressable>
    );
}

/** Hueco de carga con la forma de la tarjeta. */
export function EventCardSkeleton({ width }) {
    return (
        <View style={[styles.card, styles.skeleton, { width }]}>
            <View style={[styles.dateBlock, styles.skeletonBlock]} />
            <View style={styles.body}>
                <View style={[styles.skeletonLine, { width: '65%', height: 18 }]} />
                <View style={[styles.skeletonLine, { width: '45%', height: 12, marginTop: spacing.xs }]} />
                <View style={[styles.skeletonLine, { width: '90%', height: 12, marginTop: spacing.sm }]} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        padding: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
        ...shadows.card,
    },
    pressed: {
        backgroundColor: colors.surfaceAlt,
    },
    dateBlock: {
        width: 68,
        minHeight: 84,
        alignSelf: 'flex-start',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.xs,
        borderRadius: radius.md,
        backgroundColor: colors.primarySoft,
    },
    dateBlockPast: {
        backgroundColor: colors.surfaceAlt,
    },
    dateDay: {
        fontFamily: fontFamily.display,
        fontSize: 28,
        lineHeight: 32,
        color: colors.primary,
    },
    dateMonth: {
        fontFamily: fontFamily.semibold,
        fontSize: 13,
        lineHeight: 16,
        letterSpacing: 0.6,
        textTransform: 'uppercase',
        color: colors.primary,
    },
    dateYear: {
        fontFamily: fontFamily.medium,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textMuted,
    },
    body: {
        flex: 1,
        marginLeft: spacing.md,
        paddingVertical: spacing.xxs,
    },
    badge: {
        alignSelf: 'flex-start',
        marginBottom: spacing.xs,
        paddingHorizontal: spacing.xs,
        paddingVertical: 2,
        borderRadius: radius.pill,
        backgroundColor: colors.surfaceAlt,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.borderStrong,
    },
    badgeText: {
        fontFamily: fontFamily.semibold,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textMuted,
    },
    title: {
        fontFamily: fontFamily.display,
        fontSize: 19,
        lineHeight: 24,
        color: colors.text,
    },
    longDate: {
        marginTop: 2,
    },
    description: {
        marginTop: spacing.xs,
        color: colors.text,
    },
    placeRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: spacing.xs,
    },
    place: {
        flex: 1,
        marginLeft: spacing.xxs,
    },
    skeleton: {
        shadowOpacity: 0,
        elevation: 0,
    },
    skeletonBlock: {
        backgroundColor: colors.surfaceAlt,
    },
    skeletonLine: {
        borderRadius: radius.sm,
        backgroundColor: colors.surfaceAlt,
    },
});
