import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import '../../constants/calendarLocale'; // calendario en español
import { eventPlaces } from '../../services/placeService';
import EventCard, { EventCardSkeleton } from '../../components/EventCard';
import { AppText, Button } from '../../components/ui';
import { colors, fontFamily, radius, shadows, spacing } from '../../theme';
import {
    WEEKDAY_INITIALS,
    addMonthsISO,
    capitalize,
    formatLongDate,
    formatMonthYear,
    monthStartISO,
    parseISODate,
    todayISO,
} from '../../utils/dates';
import {
    countScheduledByDay,
    eventsOnDay,
    getStartDate,
    isActiveOn,
    splitEvents,
    minutesOfDay,
    upcomingGroupDate,
} from '../../utils/events';

const MAX_WIDTH = 1100;
// Con 720 px de contenido o más (tabletas y escritorio), calendario a la izquierda
// y lista a la derecha. La lista es siempre de una columna: casi todos los meses
// tienen un solo evento y una rejilla de dos dejaría media pantalla vacía.
const WIDE_CONTENT = 720;
const GAP = spacing.md;

// --- Calendario --------------------------------------------------------------

// Fila de iniciales (L M X J V S D). El título del mes y las flechas se pintan
// fuera del calendario para poder darles tamaño táctil y etiquetas en español.
function WeekdayRow() {
    return (
        <View style={styles.weekdays} aria-hidden>
            {WEEKDAY_INITIALS.map((d) => (
                <AppText key={d} style={styles.weekday}>
                    {d}
                </AppText>
            ))}
        </View>
    );
}

// Día del calendario. La etiqueta accesible la construye la librería con
// calendarLocale ("martes 15 de julio de 2025") más la de markedDates (", 1 evento").
function CalendarDay({ date, marking, onPress, accessibilityLabel, children }) {
    const isToday = date?.dateString === todayISO();
    const selected = !!marking?.selected;
    const hasEvents = !!marking?.marked;

    return (
        <Pressable
            onPress={() => onPress?.(date)}
            role="button"
            aria-label={(accessibilityLabel || '').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim()}
            aria-selected={selected}
            style={({ pressed }) => [
                styles.day,
                isToday && styles.dayToday,
                pressed && !selected && styles.dayPressed,
                selected && styles.daySelected,
            ]}
        >
            <AppText
                style={[
                    styles.dayText,
                    hasEvents && styles.dayTextEvents,
                    selected && styles.dayTextSelected,
                ]}
            >
                {children}
            </AppText>
            <View style={[styles.dot, hasEvents && styles.dotVisible, selected && styles.dotSelected]} />
        </Pressable>
    );
}

function MonthHeader({ month, onPrev, onNext, narrow }) {
    const d = parseISODate(month);
    const title = formatMonthYear(d.year, d.month);
    return (
        <View style={styles.monthHeader}>
            <Pressable onPress={onPrev} role="button" aria-label="Mes anterior" style={styles.arrow} hitSlop={4}>
                <MaterialCommunityIcons name="chevron-left" size={26} color={colors.primary} />
            </Pressable>
            <View style={styles.monthTitleWrap}>
                <AppText
                    style={[styles.monthTitle, narrow && styles.monthTitleNarrow]}
                    numberOfLines={1}
                    aria-live="polite"
                    role="heading"
                >
                    {title}
                </AppText>
            </View>
            <Pressable onPress={onNext} role="button" aria-label="Mes siguiente" style={styles.arrow} hitSlop={4}>
                <MaterialCommunityIcons name="chevron-right" size={26} color={colors.primary} />
            </Pressable>
        </View>
    );
}

const calendarTheme = {
    calendarBackground: colors.surface,
    'stylesheet.calendar.main': {
        week: {
            marginVertical: 2,
            flexDirection: 'row',
            justifyContent: 'space-around',
        },
    },
};

// --- Pantalla ------------------------------------------------------------------

const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

// Eventos anteriores visibles antes de pulsar «Ver todos».
const PAST_PREVIEW = 5;

// Agrupa por mes. keyDate(e) da la fecha que decide el mes (o null: «Fecha por confirmar»).
function groupByMonth(list, keyDate) {
    const result = [];
    list.forEach((e) => {
        const d = parseISODate(keyDate(e));
        const key = d ? `${d.year}-${d.month}` : 'sin-fecha';
        let group = result[result.length - 1];
        if (!group || group.key !== key) {
            group = { key, title: d ? formatMonthYear(d.year, d.month) : 'Fecha por confirmar', items: [] };
            result.push(group);
        }
        group.items.push(e);
    });
    return result;
}

// Mensaje de estado vacío: icono en un círculo suave, título y texto.
function EmptyState({ icon, title, text, children }) {
    return (
        <View style={styles.empty}>
            <View style={styles.emptyIcon} aria-hidden>
                <MaterialCommunityIcons name={icon} size={30} color={colors.primary} />
            </View>
            <AppText variant="h3" align="center" role="heading">
                {title}
            </AppText>
            {text ? (
                <AppText variant="bodySm" color="textMuted" align="center" style={styles.emptyText}>
                    {text}
                </AppText>
            ) : null}
            {children ? <View style={styles.emptyActions}>{children}</View> : null}
        </View>
    );
}

export default function EventsScreen({ navigation }) {
    const [events, setEvents] = useState([]);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [selectedDate, setSelectedDate] = useState(null);
    const now = new Date();
    const today = todayISO(now);
    // Hora actual en minutos: un evento nocturno (22:00 – 02:00) sigue «en curso»
    // hasta su hora de fin del día siguiente.
    const nowMinutes = minutesOfDay(now);
    const currentMonth = monthStartISO(today);
    const [visibleMonth, setVisibleMonth] = useState(currentMonth);
    const scrollRef = useRef(null);

    const { width: windowWidth } = useWindowDimensions();
    const contentWidth = Math.min(windowWidth, MAX_WIDTH) - spacing.lg * 2;
    const isWide = contentWidth >= WIDE_CONTENT;
    const calendarColumn = contentWidth >= 1000 ? 380 : 340;
    const listWidth = isWide ? contentWidth - calendarColumn - spacing.xl : contentWidth;
    const cardWidth = Math.floor(listWidth);
    const calendarWidth = isWide ? calendarColumn : Math.min(contentWidth, 480);

    // Una sola llamada: GET /events. La selección de día se filtra en la app.
    const loadEvents = useCallback(async () => {
        setStatus('loading');
        try {
            const data = await eventPlaces();
            setEvents(Array.isArray(data) ? data : []);
            setStatus('ready');
        } catch (error) {
            console.error('Error cargando eventos:', error);
            setStatus('error');
        }
    }, []);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    // Próximos (incluye los que están en curso) y anteriores, clasificados por fechas.
    const { upcoming, past } = useMemo(() => splitEvents(events, today, nowMinutes), [events, today, nowMinutes]);
    const [showAllPast, setShowAllPast] = useState(false);

    // Puntos del calendario: cada día de cada evento programado, también los de
    // varios días. Cancelados y aplazados no marcan días (ver countScheduledByDay).
    const scheduledByDay = useMemo(() => countScheduledByDay(events), [events]);

    const markedDates = useMemo(() => {
        const marks = {};
        Object.entries(scheduledByDay).forEach(([date, count]) => {
            marks[date] = { marked: true, accessibilityLabel: `, ${plural(count, 'evento', 'eventos')}` };
        });
        if (selectedDate) {
            const base = marks[selectedDate] || { accessibilityLabel: ', sin eventos programados' };
            marks[selectedDate] = { ...base, selected: true, accessibilityLabel: `${base.accessibilityLabel}, seleccionado` };
        }
        return marks;
    }, [scheduledByDay, selectedDate]);

    const onDayPress = useCallback((day) => {
        setSelectedDate((prev) => (prev === day.dateString ? null : day.dateString));
    }, []);

    // Desde una tarjeta: el calendario salta al mes del evento y marca su día
    // (hoy, si el evento está en curso; si no, su primer día).
    const showEventInCalendar = useCallback((event) => {
        const date = isActiveOn(event, today) ? today : getStartDate(event);
        if (!date) return;
        setSelectedDate(date);
        setVisibleMonth(monthStartISO(date));
        if (!isWide) scrollRef.current?.scrollTo({ y: 0, animated: true });
    }, [isWide, today]);

    // Día seleccionado: todos los eventos que lo ocupan, sea cual sea su estado.
    const dayEvents = useMemo(() => (selectedDate ? eventsOnDay(events, selectedDate) : []), [events, selectedDate]);

    // Próximos agrupados por mes (los que están en curso, en el mes actual).
    const upcomingGroups = useMemo(() => groupByMonth(upcoming, (e) => upcomingGroupDate(e, today)), [upcoming, today]);
    const visiblePast = showAllPast ? past : past.slice(0, PAST_PREVIEW);

    const renderCards = (items) => (
        <View style={styles.cards}>
            {items.map((e) => (
                <EventCard key={String(e.id)} event={e} today={today} nowMinutes={nowMinutes} width={cardWidth} onPress={showEventInCalendar} />
            ))}
        </View>
    );

    // --- Bloques ---
    const calendarCard = (
        <View style={[styles.calendarCard, { width: calendarWidth }]}>
            <MonthHeader
                month={visibleMonth}
                narrow={calendarWidth < 340}
                onPrev={() => setVisibleMonth((m) => addMonthsISO(m, -1))}
                onNext={() => setVisibleMonth((m) => addMonthsISO(m, 1))}
            />
            <Calendar
                key={visibleMonth} // fuerza el mes mostrado al cambiarlo desde fuera
                initialDate={visibleMonth}
                firstDay={1}
                hideExtraDays
                customHeader={WeekdayRow}
                dayComponent={CalendarDay}
                markedDates={markedDates}
                onDayPress={onDayPress}
                theme={calendarTheme}
                style={styles.calendar}
            />
            <View style={styles.legend}>
                <View style={[styles.dot, styles.dotVisible, styles.legendDot]} />
                <AppText variant="bodySm" color="textMuted" style={styles.legendText}>
                    Días con eventos
                </AppText>
                {visibleMonth !== currentMonth ? (
                    <Pressable
                        onPress={() => setVisibleMonth(currentMonth)}
                        role="button"
                        aria-label="Ir al mes actual"
                        style={({ pressed }) => [styles.todayButton, pressed && styles.todayButtonPressed]}
                        hitSlop={6}
                    >
                        <MaterialCommunityIcons name="calendar-today" size={16} color={colors.primary} />
                        <AppText style={styles.todayButtonText}>Hoy</AppText>
                    </Pressable>
                ) : null}
            </View>
        </View>
    );

    let list;
    if (status === 'loading') {
        list = (
            <View style={styles.cards} aria-busy accessibilityLabel="Cargando eventos">
                {[0, 1, 2].map((i) => (
                    <EventCardSkeleton key={i} width={cardWidth} />
                ))}
            </View>
        );
    } else if (events.length === 0) {
        list = (
            <EmptyState
                icon="calendar-blank-outline"
                title="Todavía no hay eventos publicados"
                text="Publicaremos aquí las actividades de La Janda cuando estén confirmadas por fuentes oficiales."
            >
                <Button
                    title="Explorar lugares"
                    variant="secondary"
                    icon="compass-outline"
                    fullWidth={false}
                    onPress={() => navigation?.navigate('ExploreTab')}
                />
            </EmptyState>
        );
    } else if (selectedDate) {
        list = (
            <>
                <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleWrap}>
                        <AppText variant="caption" color="textMuted">
                            {plural(dayEvents.length, 'evento', 'eventos')}
                        </AppText>
                        <AppText variant="h2" style={styles.sectionTitle}>
                            {capitalize(formatLongDate(selectedDate))}
                        </AppText>
                    </View>
                    <Button
                        title="Ver todos"
                        variant="ghost"
                        icon="format-list-bulleted"
                        fullWidth={false}
                        onPress={() => setSelectedDate(null)}
                        accessibilityLabel="Ver todos los eventos"
                    />
                </View>
                {dayEvents.length === 0 ? (
                    <View style={styles.message}>
                        <MaterialCommunityIcons name="calendar-remove-outline" size={32} color={colors.textMuted} />
                        <AppText variant="body" color="textMuted" align="center" style={styles.messageTextLast}>
                            No hay eventos este día.
                        </AppText>
                    </View>
                ) : (
                    renderCards(dayEvents)
                )}
            </>
        );
    } else {
        list = (
            <>
                {/* Próximos eventos: en curso y futuros, por fecha ascendente. */}
                <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleWrap}>
                        <AppText variant="caption" color="textMuted">
                            {upcoming.length ? plural(upcoming.length, 'evento', 'eventos') : 'Sin eventos'}
                        </AppText>
                        <AppText variant="h2" role="heading" style={styles.sectionTitle}>
                            Próximos eventos
                        </AppText>
                    </View>
                </View>
                {upcoming.length === 0 ? (
                    <EmptyState
                        icon="calendar-search"
                        title="No hay próximos eventos publicados"
                        text="Cuando se confirmen nuevas actividades en La Janda, aparecerán aquí."
                    />
                ) : (
                    upcomingGroups.map((g) => (
                        <View key={g.key} style={styles.group}>
                            <AppText variant="h3" role="heading" style={styles.groupTitle}>
                                {g.title}
                            </AppText>
                            {renderCards(g.items)}
                        </View>
                    ))
                )}

                {/* Eventos anteriores: del más reciente al más antiguo. */}
                {past.length ? (
                    <View style={styles.pastSection}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.sectionTitleWrap}>
                                <AppText variant="caption" color="textMuted">
                                    {plural(past.length, 'evento', 'eventos')}
                                </AppText>
                                <AppText variant="h2" role="heading" style={styles.sectionTitle}>
                                    Eventos anteriores
                                </AppText>
                            </View>
                        </View>
                        {renderCards(visiblePast)}
                        {past.length > PAST_PREVIEW ? (
                            <View style={styles.moreRow}>
                                <Button
                                    title={showAllPast ? 'Ver menos' : `Ver todos (${past.length})`}
                                    variant="ghost"
                                    icon={showAllPast ? 'chevron-up' : 'chevron-down'}
                                    fullWidth={false}
                                    style={styles.moreButton}
                                    onPress={() => setShowAllPast((v) => !v)}
                                    accessibilityLabel={
                                        showAllPast
                                            ? 'Ver menos eventos anteriores'
                                            : `Ver todos los eventos anteriores (${past.length})`
                                    }
                                />
                            </View>
                        ) : null}
                    </View>
                ) : null}
            </>
        );
    }

    return (
        <ScrollView
            ref={scrollRef}
            style={styles.root}
            contentContainerStyle={[styles.content, { paddingHorizontal: (windowWidth - contentWidth) / 2 }]}
        >
            {status === 'error' ? (
                <View style={styles.message}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={32} color={colors.textMuted} />
                    <AppText variant="body" color="textMuted" align="center" style={styles.messageText}>
                        No se pudieron cargar los eventos.{'\n'}Comprueba tu conexión e inténtalo de nuevo.
                    </AppText>
                    <Button title="Reintentar" variant="secondary" icon="refresh" fullWidth={false} onPress={loadEvents} />
                </View>
            ) : (
                <View style={isWide ? styles.wideLayout : null}>
                    <View style={isWide ? { width: calendarColumn } : styles.calendarRow}>{calendarCard}</View>
                    <View style={[styles.listColumn, { width: listWidth }]}>{list}</View>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        paddingTop: spacing.md,
        paddingBottom: spacing.xxl,
    },
    wideLayout: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        columnGap: spacing.xl,
    },
    calendarRow: {
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    listColumn: {},

    // Calendario
    calendarCard: {
        paddingHorizontal: spacing.xs,
        paddingTop: spacing.xs,
        paddingBottom: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
        ...shadows.card,
    },
    calendar: {
        paddingLeft: 0,
        paddingRight: 0,
    },
    monthHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: spacing.xs,
    },
    arrow: {
        width: 44,
        height: 44,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
    },
    monthTitleWrap: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    monthTitle: {
        fontFamily: fontFamily.display,
        fontSize: 20,
        lineHeight: 26,
        color: colors.text,
    },
    monthTitleNarrow: {
        fontSize: 17,
        lineHeight: 22,
    },
    todayButton: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 32,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    todayButtonPressed: {
        backgroundColor: colors.primarySoft,
    },
    todayButtonText: {
        marginLeft: spacing.xxs,
        fontFamily: fontFamily.semibold,
        fontSize: 13,
        lineHeight: 18,
        color: colors.primary,
    },
    weekdays: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingBottom: spacing.xxs,
    },
    weekday: {
        flex: 1,
        textAlign: 'center',
        fontFamily: fontFamily.semibold,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textMuted,
    },
    day: {
        width: '100%',
        maxWidth: 44,
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.pill,
    },
    dayToday: {
        borderWidth: 1.5,
        borderColor: colors.olive500,
    },
    dayPressed: {
        backgroundColor: colors.primarySoft,
    },
    daySelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    dayText: {
        fontFamily: fontFamily.regular,
        fontSize: 15,
        lineHeight: 20,
        color: colors.text,
    },
    dayTextEvents: {
        fontFamily: fontFamily.semibold,
    },
    dayTextSelected: {
        color: colors.onPrimary,
    },
    dot: {
        width: 5,
        height: 5,
        marginTop: 2,
        borderRadius: 3,
        backgroundColor: 'transparent',
    },
    dotVisible: {
        backgroundColor: colors.accent,
    },
    dotSelected: {
        backgroundColor: colors.onPrimary,
    },
    legend: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 36,
        paddingHorizontal: spacing.sm,
        paddingTop: spacing.xs,
    },
    legendDot: {
        marginTop: 0,
        marginRight: spacing.xs,
    },
    legendText: {
        flex: 1,
    },

    // Lista
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        marginBottom: spacing.sm,
    },
    sectionTitleWrap: {
        flex: 1,
        marginRight: spacing.xs,
    },
    sectionTitle: {
        marginTop: 2,
    },
    pastSection: {
        marginTop: spacing.xl,
        paddingTop: spacing.lg,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.borderStrong,
    },
    moreRow: {
        marginTop: spacing.sm,
    },
    moreButton: {
        alignSelf: 'center',
    },
    empty: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    emptyIcon: {
        width: 64,
        height: 64,
        marginBottom: spacing.sm,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primarySoft,
    },
    emptyText: {
        marginTop: spacing.xs,
        maxWidth: 420,
    },
    emptyActions: {
        marginTop: spacing.md,
    },
    group: {
        marginBottom: spacing.lg,
    },
    groupTitle: {
        marginBottom: spacing.sm,
    },
    cards: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: GAP,
    },
    message: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    messageText: {
        marginTop: spacing.xs,
        marginBottom: spacing.md,
    },
    messageTextLast: {
        marginTop: spacing.xs,
    },
});
