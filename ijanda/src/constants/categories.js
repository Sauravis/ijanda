// Presentación de las categorías que devuelve la API (/categories).
// No define categorías: solo asigna icono y foto a las que ya existen en la base de datos.
//
// Las fotos salen del mapa de imágenes aprobadas (assets/images/credits.json →
// assets/imageMap.js): solo fotografías de La Janda con autor y licencia verificados.
// Qué foto va en cada sitio lo decide app_uses en credits.json («hero», «category:<clave>»).
// Si una categoría no tiene foto aprobada, la tarjeta muestra el fondo oliva con su icono.
import { getImageForUse } from '../utils/placeImage';

export const HERO_IMAGE = {
    // Si se cambia la foto de «hero» en credits.json, revisar también label, aspectRatio y foco.
    source: getImageForUse('hero'),
    label: 'Faro de Trafalgar entre las dunas, en Zahora (Barbate)',
    aspectRatio: 1280 / 853,
    // Punto de interés (0–1): el faro, algo a la derecha del centro. Se usa para recortar sin cortarlo.
    focalX: 0.53,
    focalY: 0.55,
};

const CATEGORY_PRESENTATION = {
    senderos: {
        name: 'Senderos',
        icon: 'hiking',
        image: getImageForUse('category:senderos'),
    },
    playas: {
        name: 'Playas',
        icon: 'beach',
        image: getImageForUse('category:playas'),
    },
    monumentos: {
        name: 'Monumentos',
        icon: 'castle',
        image: getImageForUse('category:monumentos'),
    },
    gastronomia: {
        name: 'Gastronomía',
        icon: 'silverware-fork-knife',
        image: getImageForUse('category:gastronomia'), // sin fotografía aprobada todavía: null
    },
    fiestas: {
        name: 'Fiestas',
        icon: 'party-popper',
        image: getImageForUse('category:fiestas'), // sin fotografía aprobada todavía: null
    },
    alojamiento: {
        name: 'Alojamiento',
        icon: 'bed-outline',
        image: getImageForUse('category:alojamiento'),
    },
};

// Para categorías nuevas que aún no tengan foto asignada: la tarjeta muestra
// un fondo oliva con el icono genérico en lugar de una imagen.
const FALLBACK = { icon: 'map-marker-outline', image: null };

// "Gastronomía" → "gastronomia": tolera mayúsculas y tildes en el nombre de la API.
const normalize = (name = '') =>
    String(name)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

export function getCategoryPresentation(name) {
    return CATEGORY_PRESENTATION[normalize(name)] ?? FALLBACK;
}

/** Nombre visible de una categoría a partir de su clave («gastronomia» → «Gastronomía»). */
export function getCategoryNameByKey(key) {
    return CATEGORY_PRESENTATION[key]?.name ?? key;
}
