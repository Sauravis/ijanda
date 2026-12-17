// Fechas en español sin depender de Intl (igual en Android, iOS y web).
//
// La API devuelve fechas DATE de MySQL ("2025-07-15"). No se usa new Date("2025-07-15"):
// lo interpreta como medianoche UTC y en husos horarios negativos mostraría el día anterior.

export const MONTHS = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
export const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
// Índice 0 = domingo, como Date.getDay().
export const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const WEEKDAYS_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
// Cabecera del calendario, semana de lunes a domingo.
export const WEEKDAY_INITIALS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);
const pad = (n) => String(n).padStart(2, '0');

/** "2025-07-15" → { year: 2025, month: 6, day: 15 } (month 0–11), o null si no es una fecha válida. */
export function parseISODate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ''));
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const check = new Date(year, month, day);
    if (check.getFullYear() !== year || check.getMonth() !== month || check.getDate() !== day) return null;
    return { year, month, day };
}

export const toISODate = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;

/** Fecha de hoy en la zona horaria del dispositivo, "AAAA-MM-DD". */
export function todayISO(now = new Date()) {
    return toISODate(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Primer día del mes de una fecha ISO: "2025-07-15" → "2025-07-01". */
export function monthStartISO(iso) {
    const d = parseISODate(iso);
    return d ? toISODate(d.year, d.month, 1) : null;
}

/** Suma meses a un "AAAA-MM-01". */
export function addMonthsISO(monthIso, count) {
    const d = parseISODate(monthIso);
    const date = new Date(d.year, d.month + count, 1);
    return toISODate(date.getFullYear(), date.getMonth(), 1);
}

/** "2025-07-15" → "martes, 15 de julio de 2025". */
export function formatLongDate(iso) {
    const d = parseISODate(iso);
    if (!d) return '';
    const weekday = WEEKDAYS[new Date(d.year, d.month, d.day).getDay()];
    return `${weekday}, ${d.day} de ${MONTHS[d.month]} de ${d.year}`;
}

/** "2025-05-30" o "2025-05-30 10:15:00" (DATETIME) → "30 de mayo de 2025". */
export function formatDate(value) {
    const d = parseISODate(value);
    return d ? `${d.day} de ${MONTHS[d.month]} de ${d.year}` : '';
}

/** (2025, 6) → "Julio de 2025". */
export function formatMonthYear(year, month) {
    return capitalize(`${MONTHS[month]} de ${year}`);
}

/** Partes para el bloque de fecha de las tarjetas: { day: "15", month: "jul", year: "2025" }. */
export function dateParts(iso) {
    const d = parseISODate(iso);
    if (!d) return null;
    return { day: String(d.day), month: MONTHS_SHORT[d.month], year: String(d.year) };
}

/** true si la fecha es anterior a hoy. Las fechas ISO se comparan como texto. */
export function isPastDate(iso, today = todayISO()) {
    return !!parseISODate(iso) && iso.slice(0, 10) < today;
}
