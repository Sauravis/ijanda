import images, { imageCredits, imageUses } from '../../assets/imageMap';

// Las fotos de los lugares van incluidas en la app (assets/images) y se localizan
// a partir del nombre de archivo guardado en la columna `image` de la base de datos,
// con la misma clave que genera generateImageMap.js:
//   "Playa el Palmar 1 Vejer.jpg" → "Playa_el_Palmar_1_Vejer"
export function placeImageKey(filename) {
    return String(filename ?? '')
        .replace(/\.[^/.]+$/, '')
        .replace(/\s+/g, '_');
}

/**
 * Devuelve el recurso de imagen (require) de un lugar, o null si no hay foto.
 * Sin foto, las pantallas muestran un fondo de la marca en lugar de una imagen
 * genérica que no corresponde al lugar.
 */
export function getPlaceImage(filename) {
    if (!filename) return null;
    return images[placeImageKey(filename)] ?? null;
}

/**
 * Devuelve los créditos de la foto de un lugar ({ author, license, license_url,
 * source_url, modifications }), generados desde assets/images/credits.json,
 * o null si el lugar no tiene una foto aprobada.
 */
export function getPlaceImageCredit(filename) {
    if (!filename) return null;
    const key = placeImageKey(filename);
    if (!images[key]) return null;
    return imageCredits[key] ?? null;
}

/**
 * Foto aprobada de un uso fijo de la app ('hero', 'profile_banner', 'category:senderos'…),
 * según app_uses en assets/images/credits.json, o null si ese uso no tiene foto.
 */
export function getImageForUse(use) {
    const key = imageUses[use];
    return key ? images[key] ?? null : null;
}

/**
 * Todas las fotos aprobadas con sus créditos, ordenadas por lugar, para la
 * pantalla «Créditos de las fotografías».
 */
export function getAllImageCredits() {
    return Object.keys(imageCredits)
        .filter((key) => images[key])
        .map((key) => ({ key, source: images[key], ...imageCredits[key] }))
        .sort((a, b) => (a.place_id ?? Infinity) - (b.place_id ?? Infinity) || a.key.localeCompare(b.key));
}
