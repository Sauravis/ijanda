// Coordenadas de los lugares para el mapa.
//
// La API devuelve latitude y longitude como texto (columnas DECIMAL de MySQL, p. ej.
// "36.455852") o null si el lugar aún no está geolocalizado. Aquí se convierten a
// número y se descarta cualquier valor que no sea una coordenada válida: el mapa
// nunca debe colocar un lugar en una posición inventada.

// Número decimal sencillo: signo opcional, dígitos y parte decimal opcional.
// Rechaza cadenas vacías, espacios internos, exponentes, "Infinity", etc.
const DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/;

/**
 * Convierte una coordenada (número o texto) a número dentro de [min, max].
 * @returns {number|null} null si el valor falta o no es válido.
 */
export function parseCoordinate(value, min, max) {
    let number;
    if (typeof value === 'number') {
        number = value;
    } else if (typeof value === 'string') {
        const text = value.trim();
        if (!DECIMAL_PATTERN.test(text)) return null;
        number = Number(text);
    } else {
        return null;
    }
    if (!Number.isFinite(number) || number < min || number > max) return null;
    return number;
}

/**
 * Precisión de la ubicación. Si falta o no se reconoce, se trata como aproximada:
 * nunca se presenta como exacto un dato del que no consta su precisión.
 * @returns {'exact'|'approximate'}
 */
export function normalizePrecision(value) {
    return value === 'exact' ? 'exact' : 'approximate';
}

/**
 * Lugares que se pueden mostrar en el mapa, con datos planos y serializables
 * (se envían al componente del mapa, que en Android/iOS vive en una WebView).
 *
 * @param {Array} places  Lugares de la API (con category_name, como los de allPlaces()).
 * @returns {Array<{ id: number, name: string, category: string, latitude: number,
 *          longitude: number, precision: 'exact'|'approximate' }>}
 */
export function getMapPlaces(places) {
    if (!Array.isArray(places)) return [];
    const result = [];
    for (const place of places) {
        if (!place) continue;
        const latitude = parseCoordinate(place.latitude, -90, 90);
        const longitude = parseCoordinate(place.longitude, -180, 180);
        const id = Number(place.id);
        // Las dos coordenadas tienen que ser válidas: media coordenada no sirve.
        if (latitude === null || longitude === null || !Number.isInteger(id)) continue;
        result.push({
            id,
            name: String(place.name ?? ''),
            category: place.category_name ? String(place.category_name) : '',
            latitude,
            longitude,
            precision: normalizePrecision(place.geo_precision),
        });
    }
    return result;
}
