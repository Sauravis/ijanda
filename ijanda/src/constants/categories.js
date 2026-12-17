// Presentación de las categorías que devuelve la API (/categories).
// No define categorías: solo asigna icono y foto a las que ya existen en la base de datos.
//
// Las fotos son de lugares reales de La Janda que ya estaban en assets/images
// (las de assets/category miden 200×200 px y se verían pixeladas en tarjetas grandes).

export const HERO_IMAGE = {
    source: require('../../assets/images/Playa Los Caños 2 Barbate.jpg'),
    label: 'Faro de Trafalgar al atardecer, desde la playa de Los Caños de Meca (Barbate)',
    aspectRatio: 2438 / 1625,
    // Punto de interés (0–1): el faro está a la derecha. Se usa para recortar sin cortarlo.
    focalX: 0.78,
    focalY: 0.5,
};

const CATEGORY_PRESENTATION = {
    senderos: {
        icon: 'hiking',
        image: require('../../assets/images/Sendero de Roche Conil de la Frontera 2.jpg'),
    },
    playas: {
        icon: 'beach',
        image: require('../../assets/images/Playa el Palmar 1 Vejer.jpg'),
    },
    monumentos: {
        icon: 'castle',
        image: require('../../assets/images/Castillo de Medina Sidonia.jpg'),
    },
    gastronomia: {
        icon: 'silverware-fork-knife',
        image: require('../../assets/images/Degustación de dulces artesanos Medina Sidonia 2.jpg'),
    },
    fiestas: {
        icon: 'party-popper',
        image: require('../../assets/images/Feria Vejer de la frontera 2.jpg'),
    },
    alojamiento: {
        icon: 'bed-outline',
        image: require('../../assets/images/El Palomar de la Breña Barbate 2.jpg'),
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
