import { MUNICIPALITIES, MUNICIPALITY_FALSE_FRIENDS } from '../constants/municipalities';

// Letras con tilde o diéresis → letra base. Se hace a mano en lugar de con
// String.prototype.normalize para no depender del soporte Intl de cada motor.
const ACCENTS = {
    á: 'a', à: 'a', â: 'a', ä: 'a',
    é: 'e', è: 'e', ê: 'e', ë: 'e',
    í: 'i', ì: 'i', î: 'i', ï: 'i',
    ó: 'o', ò: 'o', ô: 'o', ö: 'o',
    ú: 'u', ù: 'u', û: 'u', ü: 'u',
    ñ: 'n', ç: 'c',
};

/** Texto en minúsculas, sin tildes y con los espacios agrupados. */
export function normalizeText(value) {
    return String(value ?? '')
        .toLowerCase()
        .replace(/[áàâäéèêëíìîïóòôöúùûüñç]/g, (ch) => ACCENTS[ch])
        .replace(/\s+/g, ' ')
        .trim();
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Palabra completa: delimitada por algo que no sea letra o número.
const wholeWord = (alias) => new RegExp(`(^|[^a-z0-9])${escapeRegExp(alias)}($|[^a-z0-9])`);
const MUNICIPALITY_PATTERNS = MUNICIPALITIES.map((m) => ({
    name: m.name,
    patterns: m.aliases.map(wholeWord),
}));

/**
 * Municipios de La Janda que menciona el texto de localidad. Puede devolver
 * varios («Barbate, Zahara de los Atunes, Conil») o ninguno (Tarifa, Chiclana,
 * textos ambiguos).
 */
export function getMunicipalities(location) {
    let text = normalizeText(location);
    for (const phrase of MUNICIPALITY_FALSE_FRIENDS) text = text.split(phrase).join(' ');
    return MUNICIPALITY_PATTERNS
        .filter((m) => m.patterns.some((re) => re.test(text)))
        .map((m) => m.name);
}

/** ¿Contiene el nombre o la localidad del lugar todas las palabras buscadas? */
export function matchesQuery(place, query) {
    const words = normalizeText(query).split(' ').filter(Boolean);
    if (!words.length) return true;
    const haystack = normalizeText(`${place.name ?? ''} ${place.location ?? ''}`);
    return words.every((w) => haystack.includes(w));
}

/**
 * Aplica los tres filtros a la vez.
 * @param {Array}  places        Lugares con `municipalities` ya calculados.
 * @param {object} filters       { query, categoryId|null, municipality|null }
 */
export function filterPlaces(places, { query = '', categoryId = null, municipality = null } = {}) {
    return places.filter(
        (p) =>
            (categoryId == null || Number(p.category_id) === Number(categoryId)) &&
            (municipality == null || p.municipalities.includes(municipality)) &&
            matchesQuery(p, query)
    );
}
