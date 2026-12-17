import images from '../../assets/imageMap';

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
