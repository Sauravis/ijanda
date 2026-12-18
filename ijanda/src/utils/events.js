// Lógica de la agenda: fechas, estados y textos de los eventos de GET /events.
//
// Funciones puras, sin React, para poder probarlas por separado. Nunca completan
// datos que falten: si la API no trae un dato, la tarjeta no lo muestra (o dice
// que está por confirmar), pero no lo inventa.
//
// Campos que usa (todos opcionales salvo start_date):
//   start_date, end_date            "AAAA-MM-DD"; sin end_date, el evento dura un día.
//   date                            Alias antiguo de start_date. Se usa si falta start_date.
//   start_time, end_time            "HH:MM:SS".
//   venue, municipality, place_name Ubicación.
//   is_free, price_text             Precio.
//   url                             Información oficial (solo https://).
//   status                          'scheduled' | 'cancelled' | 'postponed'.
//   source                          Fuente de la información.

import { MONTHS, MONTHS_SHORT, WEEKDAYS, parseISODate, toISODate } from './dates';

export const STATUS = {
    SCHEDULED: 'scheduled',
    CANCELLED: 'cancelled',
    POSTPONED: 'postponed',
};

// Tope de días que se recorren para marcar un evento en el calendario. Protege
// de un end_date erróneo (p. ej. un año de más); un evento real no dura tanto.
export const MAX_SPAN_DAYS = 366;

const isoOf = (value) => {
    const d = parseISODate(value);
    return d ? toISODate(d.year, d.month, d.day) : null;
};

/** Primer día del evento ("AAAA-MM-DD") o null. Acepta el alias `date`. */
export function getStartDate(event) {
    return isoOf(event?.start_date) ?? isoOf(event?.date);
}

/** Último día del evento. Sin end_date (o si no es válido), el mismo día de inicio. */
export function getEndDate(event) {
    const start = getStartDate(event);
    if (!start) return null;
    const end = isoOf(event?.end_date);
    return end && end > start ? end : start;
}

export const isMultiDay = (event) => {
    const start = getStartDate(event);
    return !!start && getEndDate(event) !== start;
};

/** Estado normalizado. Un valor desconocido se trata como programado. */
export function getStatus(event) {
    const s = String(event?.status ?? '').toLowerCase();
    return s === STATUS.CANCELLED || s === STATUS.POSTPONED ? s : STATUS.SCHEDULED;
}

/** true si el evento ocupa ese día (inicio y fin incluidos). */
export function isActiveOn(event, iso) {
    const start = getStartDate(event);
    return !!start && start <= iso && iso <= getEndDate(event);
}

/**
 * true si el evento termina al día siguiente de empezar: no tiene end_date,
 * tiene hora de inicio y de fin, y la de fin es igual o anterior a la de inicio
 * (p. ej. 22:00 – 02:00). Con end_date explícita, manda end_date.
 */
export function endsNextDay(event) {
    if (isoOf(event?.end_date)) return false;
    const start = parseTime(event?.start_time);
    const end = parseTime(event?.end_time);
    return !!start && !!end && end.minutes <= start.minutes;
}

/** Minutos desde medianoche de una fecha (por defecto, ahora). */
export const minutesOfDay = (now = new Date()) => now.getHours() * 60 + now.getMinutes();

/**
 * Situación del evento respecto a hoy:
 *   'upcoming' empieza después de hoy · 'ongoing' hoy está dentro de su intervalo
 *   'past' terminó antes de hoy · 'undated' sin fecha válida.
 *
 * Se decide por fechas, salvo en los eventos que terminan al día siguiente
 * (endsNextDay): el día siguiente siguen «en curso» hasta su hora de fin.
 * nowMinutes son los minutos desde medianoche de la hora actual; si no se
 * conoce, no se da el evento por terminado.
 */
export function getTimeline(event, today, nowMinutes = null) {
    const start = getStartDate(event);
    if (!start) return 'undated';
    const end = getEndDate(event);
    if (end < today) {
        if (endsNextDay(event) && addDaysISO(end, 1) === today) {
            const endTime = parseTime(event.end_time);
            if (nowMinutes === null || nowMinutes === undefined || nowMinutes < endTime.minutes) return 'ongoing';
        }
        return 'past';
    }
    return start <= today ? 'ongoing' : 'upcoming';
}

/**
 * Etiquetas de la tarjeta. El estado manda sobre la fecha: un evento cancelado
 * o aplazado nunca se muestra como «En curso» ni como «Finalizado».
 * @returns {Array<'cancelled'|'postponed'|'ongoing'|'finished'>}
 */
export function getBadges(event, today, nowMinutes = null) {
    const status = getStatus(event);
    if (status !== STATUS.SCHEDULED) return [status];
    const timeline = getTimeline(event, today, nowMinutes);
    if (timeline === 'ongoing') return ['ongoing'];
    if (timeline === 'past') return ['finished'];
    return [];
}

// "HH:MM:SS" → minutos desde medianoche y texto "HH:MM".
function parseTime(value) {
    const m = /^(\d{2}):(\d{2})/.exec(String(value ?? ''));
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h > 23 || min > 59) return null;
    return { minutes: h * 60 + min, text: `${m[1]}:${m[2]}` };
}

const compareTimes = (a, b) => {
    // Sin hora, después de los que tienen hora.
    const ta = parseTime(a?.start_time);
    const tb = parseTime(b?.start_time);
    if (ta && tb) return ta.minutes - tb.minutes;
    if (ta) return -1;
    if (tb) return 1;
    return 0;
};

/** Orden de la agenda: inicio ascendente, hora, id. Sin fecha, al final. */
export function compareUpcoming(a, b) {
    const sa = getStartDate(a) ?? '9999-99-99';
    const sb = getStartDate(b) ?? '9999-99-99';
    if (sa !== sb) return sa < sb ? -1 : 1;
    return compareTimes(a, b) || Number(a.id) - Number(b.id);
}

/** Orden de los anteriores: el que terminó más tarde primero. */
export function comparePast(a, b) {
    const ea = getEndDate(a);
    const eb = getEndDate(b);
    if (ea !== eb) return ea > eb ? -1 : 1;
    const sa = getStartDate(a);
    const sb = getStartDate(b);
    if (sa !== sb) return sa > sb ? -1 : 1;
    return compareTimes(b, a) || Number(b.id) - Number(a.id);
}

/**
 * Separa la agenda en próximos (incluye los que están en curso y los que no
 * tienen fecha válida, al final) y anteriores. Clasifica por fechas (y por la
 * hora de fin en los eventos nocturnos, ver getTimeline), sea cual sea el
 * estado: la etiqueta de estado se mantiene en la tarjeta.
 */
export function splitEvents(list, today, nowMinutes = null) {
    const upcoming = [];
    const past = [];
    (Array.isArray(list) ? list : []).forEach((e) => {
        (getTimeline(e, today, nowMinutes) === 'past' ? past : upcoming).push(e);
    });
    upcoming.sort(compareUpcoming);
    past.sort(comparePast);
    return { upcoming, past };
}

/** Eventos que ocupan un día, en orden de agenda. */
export function eventsOnDay(list, iso) {
    return (Array.isArray(list) ? list : []).filter((e) => isActiveOn(e, iso)).sort(compareUpcoming);
}

/** Suma días a una fecha ISO sin pasar por UTC. */
export function addDaysISO(iso, count) {
    const d = parseISODate(iso);
    const date = new Date(d.year, d.month, d.day + count);
    return toISODate(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Días que ocupa el evento, como máximo MAX_SPAN_DAYS. */
export function eventDays(event) {
    const start = getStartDate(event);
    if (!start) return [];
    const end = getEndDate(event);
    const days = [];
    for (let day = start; day <= end && days.length < MAX_SPAN_DAYS; day = addDaysISO(day, 1)) {
        days.push(day);
    }
    return days;
}

/**
 * Días con eventos para el calendario: { "AAAA-MM-DD": número de eventos }.
 * Solo cuentan los programados: un evento cancelado o aplazado no marca su día
 * como si fuera a celebrarse (sigue apareciendo al seleccionar ese día).
 */
export function countScheduledByDay(list) {
    const counts = {};
    (Array.isArray(list) ? list : []).forEach((e) => {
        if (getStatus(e) !== STATUS.SCHEDULED) return;
        eventDays(e).forEach((day) => {
            counts[day] = (counts[day] || 0) + 1;
        });
    });
    return counts;
}

/**
 * Mes en el que se agrupa un evento próximo: el de su inicio o, si ya está en
 * curso, el mes actual (un evento iniciado en noviembre que sigue en diciembre
 * aparece en diciembre).
 */
export function upcomingGroupDate(event, today) {
    const start = getStartDate(event);
    if (!start) return null;
    return start < today ? today : start;
}

// --- Textos -------------------------------------------------------------------

const weekdayOf = (d) => WEEKDAYS[new Date(d.year, d.month, d.day).getDay()];

/**
 * Fecha o intervalo en texto:
 *   "martes, 15 de julio de 2025"
 *   "Del martes 15 al domingo 20 de julio de 2025"
 *   "Del lunes 30 de junio al miércoles 2 de julio de 2025"
 *   "Del miércoles 31 de diciembre de 2025 al jueves 1 de enero de 2026"
 */
export function formatDateRange(event) {
    const start = parseISODate(getStartDate(event));
    if (!start) return '';
    const end = parseISODate(getEndDate(event));
    const s = `${weekdayOf(start)} ${start.day}`;
    if (start.year === end.year && start.month === end.month && start.day === end.day) {
        return `${weekdayOf(start)}, ${start.day} de ${MONTHS[start.month]} de ${start.year}`;
    }
    const e = `${weekdayOf(end)} ${end.day} de ${MONTHS[end.month]} de ${end.year}`;
    if (start.year !== end.year) return `Del ${s} de ${MONTHS[start.month]} de ${start.year} al ${e}`;
    if (start.month !== end.month) return `Del ${s} de ${MONTHS[start.month]} al ${e}`;
    return `Del ${s} al ${e}`;
}

/**
 * Bloque de fecha de la tarjeta:
 *   un día      → { day: "15", month: "jul", year: "2025" }
 *   mismo mes   → { day: "15–20", month: "jul", year: "2025" }
 *   otro mes    → { day: "30–2", month: "jun–jul", year: "2025" }
 *   otro año    → { day: "31–1", month: "dic–ene", year: "2025–26" }
 */
export function dateBlockParts(event) {
    const start = parseISODate(getStartDate(event));
    if (!start) return null;
    const end = parseISODate(getEndDate(event));
    const sameDay = start.year === end.year && start.month === end.month && start.day === end.day;
    if (sameDay) return { day: String(start.day), month: MONTHS_SHORT[start.month], year: String(start.year), range: false };
    const month =
        start.year === end.year && start.month === end.month
            ? MONTHS_SHORT[start.month]
            : `${MONTHS_SHORT[start.month]}–${MONTHS_SHORT[end.month]}`;
    const year = start.year === end.year ? String(start.year) : `${start.year}–${String(end.year).slice(-2)}`;
    return { day: `${start.day}–${end.day}`, month, year, range: true };
}

/**
 * Horario: "20:30", "22:00 – 23:30" o "22:00 – 02:00 (día siguiente)"
 * (cuando el evento termina al día siguiente, ver endsNextDay).
 * Sin hora de inicio válida, null.
 */
export function formatTimeRange(event) {
    const start = parseTime(event?.start_time);
    if (!start) return null;
    const end = parseTime(event?.end_time);
    if (!end) return start.text;
    return `${start.text} – ${end.text}${endsNextDay(event) ? ' (día siguiente)' : ''}`;
}

const clean = (value) => {
    const text = typeof value === 'string' ? value.trim() : '';
    return text || null;
};

/**
 * Precio: el texto publicado por la fuente si existe; si no, «Gratuito» o
 * «De pago» según is_free. Si no consta nada, null.
 */
export function formatPrice(event) {
    const text = clean(event?.price_text);
    if (text) return text;
    if (event?.is_free === null || event?.is_free === undefined || event?.is_free === '') return null;
    const free = Number(event.is_free);
    if (free === 1) return 'Gratuito';
    if (free === 0) return 'De pago';
    return null;
}

/**
 * Ubicación:
 *   { text: "Plaza de España · Vejer de la Frontera", confirmed: true }
 *   { text: "Barbate · Lugar por confirmar", confirmed: false }   (solo municipio)
 *   { text: "Ubicación por confirmar", confirmed: false }        (sin datos)
 */
export function getLocation(event) {
    const venue = clean(event?.venue);
    const place = clean(event?.place_name);
    const municipality = clean(event?.municipality);
    const names = [];
    [venue, place].forEach((n) => {
        if (n && !names.some((x) => x.toLowerCase() === n.toLowerCase())) names.push(n);
    });
    if (names.length) {
        if (municipality && !names.some((x) => x.toLowerCase() === municipality.toLowerCase())) names.push(municipality);
        return { text: names.join(' · '), confirmed: true };
    }
    if (municipality) return { text: `${municipality} · Lugar por confirmar`, confirmed: false };
    return { text: 'Ubicación por confirmar', confirmed: false };
}

/** Enlace oficial, solo si es https:// con dominio. */
export function getOfficialUrl(event) {
    const url = clean(event?.url);
    return url && /^https:\/\/[^\s/?#]+\.[^\s/?#]+/i.test(url) ? url : null;
}

/**
 * Fuente en texto breve. Si es una dirección web, solo el dominio
 * ("https://www.vejer.es/agenda/..." → "vejer.es").
 */
export function formatSource(event) {
    const source = clean(event?.source);
    if (!source) return null;
    const m = /^https?:\/\/(?:www\.)?([^/?#\s]+)/i.exec(source);
    return m ? m[1] : source;
}
