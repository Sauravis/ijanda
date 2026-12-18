import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from './ui';
import { colors, fontFamily, radius, shadows, spacing } from '../theme';
import { capitalize } from '../utils/dates';
import {
    STATUS,
    dateBlockParts,
    formatDateRange,
    formatPrice,
    formatSource,
    formatTimeRange,
    getBadges,
    getLocation,
    getOfficialUrl,
    getStatus,
} from '../utils/events';

// Etiquetas: siempre con texto e icono (no solo color).
// En móvil, el día o el intervalo («18–20») va en una sola línea dentro del bloque de
// fecha y se reduce si no cabe (por ejemplo, con la fuente del sistema ampliada): si no,
// Android lo parte en «18–2» / «0». En web el texto ya cabe y no se toca.
const DATE_DAY_FIT = Platform.OS === 'web'
    ? {}
    : { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.5 };

const BADGES = {
    ongoing: { text: 'En curso', icon: 'progress-clock', bg: colors.primary, border: colors.primary, fg: colors.onPrimary },
    finished: { text: 'Finalizado', icon: 'check', bg: colors.surfaceAlt, border: colors.borderStrong, fg: colors.textMuted },
    cancelled: { text: 'Cancelado', icon: 'cancel', bg: colors.surface, border: colors.error, fg: colors.error },
    postponed: { text: 'Aplazado', icon: 'calendar-clock', bg: colors.surfaceAlt, border: colors.borderStrong, fg: colors.text },
};

function Badge({ kind }) {
    const b = BADGES[kind];
    return (
        <View style={[styles.badge, { backgroundColor: b.bg, borderColor: b.border }]}>
            <MaterialCommunityIcons name={b.icon} size={14} color={b.fg} />
            <AppText style={[styles.badgeText, { color: b.fg }]}>{b.text}</AppText>
        </View>
    );
}

function MetaRow({ icon, children, muted }) {
    return (
        <View style={styles.metaRow}>
            <MaterialCommunityIcons name={icon} size={16} color={muted ? colors.textSubtle : colors.olive500} style={styles.metaIcon} />
            <AppText variant="bodySm" color={muted ? 'textSubtle' : 'textMuted'} style={[styles.metaText, muted && styles.metaTextMuted]}>
                {children}
            </AppText>
        </View>
    );
}

/**
 * Tarjeta de evento de la agenda.
 *
 * Muestra solo lo que trae la API: fecha o intervalo, horario, ubicación,
 * precio, enlace oficial y fuente. Si no hay ubicación, «Ubicación por
 * confirmar». El estado manda sobre la fecha:
 *   - Cancelado: etiqueta y fecha tachada. Nunca aparece como «Finalizado».
 *   - Aplazado: la fecha guardada es la prevista inicialmente, no una fecha
 *     confirmada; se muestra tachada con «Nueva fecha pendiente de confirmar».
 *     Cuando haya nueva fecha, el evento se actualiza y vuelve a «programado».
 *
 * @param {object}  event
 * @param {string}  today       "AAAA-MM-DD"
 * @param {number}  nowMinutes  Minutos desde medianoche (eventos nocturnos).
 * @param {number}  width
 * @param {(event) => void} onPress  Muestra el día del evento en el calendario.
 */
export default function EventCard({ event, today, nowMinutes, width, onPress }) {
    const status = getStatus(event);
    const badges = getBadges(event, today, nowMinutes);
    const isPostponed = status === STATUS.POSTPONED;
    const isCancelled = status === STATUS.CANCELLED;
    const isFinished = badges.includes('finished');

    const parts = dateBlockParts(event);
    const dateText = capitalize(formatDateRange(event));
    const time = formatTimeRange(event);
    const location = getLocation(event);
    const price = formatPrice(event);
    const url = getOfficialUrl(event);
    const source = formatSource(event);

    // Un aplazado no tiene fecha confirmada que enseñar en el calendario.
    const canShowInCalendar = !!parts && !isPostponed;

    let dateLabel;
    if (!parts) dateLabel = 'fecha por confirmar';
    else if (isPostponed) dateLabel = `aplazado, nueva fecha pendiente de confirmación; fecha prevista inicialmente: ${dateText}`;
    else if (isCancelled) dateLabel = `cancelado; estaba previsto el ${dateText}`;
    else dateLabel = dateText;

    const label = [
        event.name,
        dateLabel,
        badges.includes('ongoing') ? 'en curso' : null,
        isFinished ? 'finalizado' : null,
        time ? `horario ${time}` : null,
        location.text,
        price ? `precio: ${price}` : null,
    ]
        .filter(Boolean)
        .join(', ');

    const Main = canShowInCalendar ? Pressable : View;
    const mainProps = canShowInCalendar
        ? {
              onPress: () => onPress?.(event),
              role: 'button',
              'aria-label': `${label}. Ver en el calendario`,
              style: ({ pressed }) => [styles.main, pressed && styles.pressed],
          }
        : { 'aria-label': label, role: 'group', style: styles.main };

    return (
        <View style={[styles.card, { width }]}>
            <Main {...mainProps}>
                <View style={[styles.dateBlock, (isFinished || isCancelled || isPostponed) && styles.dateBlockMuted]} aria-hidden>
                    {parts && !isPostponed ? (
                        <>
                            <AppText
                                {...DATE_DAY_FIT}
                                style={[
                                    styles.dateDay,
                                    parts.range && styles.dateDayRange,
                                    parts.day.length > 5 && styles.dateDayLong,
                                    (isFinished || isCancelled) && styles.dateMutedText,
                                    isCancelled && styles.struck,
                                ]}
                            >
                                {parts.day}
                            </AppText>
                            <AppText style={[styles.dateMonth, (isFinished || isCancelled) && styles.dateMutedText]}>{parts.month}</AppText>
                            <AppText style={styles.dateYear}>{parts.year}</AppText>
                        </>
                    ) : (
                        <MaterialCommunityIcons name="calendar-question" size={28} color={isPostponed ? colors.textMuted : colors.primary} />
                    )}
                </View>

                <View style={styles.body}>
                    {badges.length ? (
                        <View style={styles.badges}>
                            {badges.map((b) => (
                                <Badge key={b} kind={b} />
                            ))}
                        </View>
                    ) : null}

                    <AppText style={[styles.title, isCancelled && styles.titleCancelled]}>{event.name}</AppText>

                    {isPostponed ? (
                        <>
                            <View style={styles.pendingRow}>
                                <MaterialCommunityIcons name="calendar-question" size={16} color={colors.text} style={styles.metaIcon} />
                                <AppText variant="bodySm" style={styles.pendingText}>
                                    Nueva fecha pendiente de confirmar
                                </AppText>
                            </View>
                            {parts ? (
                                <AppText variant="bodySm" color="textSubtle" style={styles.longDate}>
                                    Fecha prevista inicialmente: <AppText variant="bodySm" color="textSubtle" style={styles.struck}>{dateText}</AppText>
                                </AppText>
                            ) : null}
                        </>
                    ) : (
                        <AppText
                            variant="bodySm"
                            color={isCancelled ? 'textSubtle' : 'textMuted'}
                            style={[styles.longDate, isCancelled && styles.struck]}
                        >
                            {parts ? dateText : 'Fecha por confirmar'}
                        </AppText>
                    )}

                    {event.description ? (
                        <AppText variant="bodySm" style={styles.description}>
                            {event.description}
                        </AppText>
                    ) : null}

                    <View style={styles.meta}>
                        {time && !isPostponed ? <MetaRow icon="clock-outline">{time}</MetaRow> : null}
                        <MetaRow icon={location.confirmed ? 'map-marker-outline' : 'map-marker-question-outline'} muted={!location.confirmed}>
                            {location.text}
                        </MetaRow>
                        {price ? <MetaRow icon="ticket-outline">{price}</MetaRow> : null}
                    </View>

                    {source ? (
                        <AppText style={styles.source} numberOfLines={2}>
                            Fuente: {source}
                        </AppText>
                    ) : null}
                </View>
            </Main>

            {url ? (
                <View style={styles.footer}>
                    <Pressable
                        onPress={() => Linking.openURL(url).catch((error) => console.warn('No se pudo abrir el enlace:', error))}
                        role="link"
                        aria-label={`Web oficial de ${event.name} (se abre fuera de iJanda)`}
                        style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}
                        hitSlop={4}
                    >
                        <MaterialCommunityIcons name="open-in-new" size={16} color={colors.primary} />
                        <AppText style={styles.linkText}>Web oficial</AppText>
                    </Pressable>
                </View>
            ) : null}
        </View>
    );
}

/** Hueco de carga con la forma de la tarjeta. */
export function EventCardSkeleton({ width }) {
    return (
        <View style={[styles.card, styles.skeleton, { width }]}>
            <View style={styles.main}>
                <View style={[styles.dateBlock, styles.skeletonBlock]} />
                <View style={styles.body}>
                    <View style={[styles.skeletonLine, { width: '65%', height: 18 }]} />
                    <View style={[styles.skeletonLine, { width: '45%', height: 12, marginTop: spacing.xs }]} />
                    <View style={[styles.skeletonLine, { width: '90%', height: 12, marginTop: spacing.sm }]} />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
        overflow: 'hidden',
        ...shadows.card,
    },
    main: {
        flexDirection: 'row',
        padding: spacing.sm,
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
        paddingHorizontal: 2,
        borderRadius: radius.md,
        backgroundColor: colors.primarySoft,
    },
    dateBlockMuted: {
        backgroundColor: colors.surfaceAlt,
    },
    dateDay: {
        fontFamily: fontFamily.display,
        fontSize: 28,
        lineHeight: 32,
        color: colors.primary,
    },
    dateDayRange: {
        fontSize: 20,
        lineHeight: 26,
    },
    dateDayLong: {
        fontSize: 17,
        lineHeight: 22,
    },
    dateMonth: {
        fontFamily: fontFamily.semibold,
        fontSize: 13,
        lineHeight: 16,
        letterSpacing: 0.6,
        textTransform: 'uppercase',
        color: colors.primary,
        textAlign: 'center',
    },
    dateMutedText: {
        color: colors.textMuted,
    },
    dateYear: {
        fontFamily: fontFamily.medium,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textMuted,
    },
    struck: {
        textDecorationLine: 'line-through',
    },
    body: {
        flex: 1,
        marginLeft: spacing.md,
        paddingVertical: spacing.xxs,
    },
    badges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.xxs,
        marginBottom: spacing.xs,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.xs,
        paddingVertical: 2,
        borderRadius: radius.pill,
        borderWidth: 1,
    },
    badgeText: {
        marginLeft: 3,
        fontFamily: fontFamily.semibold,
        fontSize: 12,
        lineHeight: 16,
    },
    title: {
        fontFamily: fontFamily.display,
        fontSize: 19,
        lineHeight: 24,
        color: colors.text,
    },
    titleCancelled: {
        color: colors.textMuted,
    },
    longDate: {
        marginTop: 2,
    },
    pendingRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: spacing.xxs,
    },
    pendingText: {
        flex: 1,
        fontFamily: fontFamily.semibold,
        color: colors.text,
    },
    description: {
        marginTop: spacing.xs,
        color: colors.text,
    },
    meta: {
        marginTop: spacing.xs,
        gap: spacing.xxs,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    metaIcon: {
        marginTop: 2,
        marginRight: spacing.xxs,
    },
    metaText: {
        flex: 1,
    },
    metaTextMuted: {
        fontStyle: 'italic',
    },
    source: {
        marginTop: spacing.xs,
        fontFamily: fontFamily.regular,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textSubtle,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.border,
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
        marginLeft: spacing.xxs,
        fontFamily: fontFamily.semibold,
        fontSize: 14,
        lineHeight: 20,
        color: colors.primary,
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
