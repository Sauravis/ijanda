// Lugares, favoritos y eventos. Las rutas de favoritos usan la sesión (token):
// la API identifica al usuario por el token, nunca por un id enviado desde aquí.
import { ApiError, apiRequest } from './api';

// Máximo de identificadores que acepta POST /places/by-ids en cada petición.
const MAX_IDS_PER_REQUEST = 50;

export function categories() {
    return apiRequest('/categories');
}

export function placesByCategory(name) {
    return apiRequest(`/places?name=${encodeURIComponent(name)}`);
}

/** Ficha de un lugar, o null si no existe (404). */
export async function place(id) {
    try {
        return await apiRequest(`/place?id=${encodeURIComponent(id)}`);
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
    }
}

/** Favoritos del usuario de la sesión. */
export function favoritePlaces() {
    return apiRequest('/favorites', { auth: true });
}

/** Guarda un lugar en favoritos. Devuelve { success, created }. */
export function addFavorites(placeId) {
    return apiRequest('/favorites', { method: 'POST', body: { place_id: placeId }, auth: true });
}

/** Indica si un lugar está en favoritos: { is_favorite }. */
export function isFavorite(placeId) {
    return apiRequest(`/favorites/check?place_id=${encodeURIComponent(placeId)}`, { auth: true });
}

/** Quita un lugar de favoritos. Devuelve { success, deleted }. */
export function removeFavorite(placeId) {
    return apiRequest('/favorites', { method: 'DELETE', body: { place_id: placeId }, auth: true });
}

/** Lugares por id (en bloques de 50, el máximo de la API). */
export async function placesByIds(ids) {
    const chunks = [];
    for (let i = 0; i < ids.length; i += MAX_IDS_PER_REQUEST) {
        chunks.push(ids.slice(i, i + MAX_IDS_PER_REQUEST));
    }
    const lists = await Promise.all(
        chunks.map((chunk) => apiRequest('/places/by-ids', { method: 'POST', body: { ids: chunk } }))
    );
    return lists.flat();
}

export function eventPlaces(date) {
    return apiRequest(date ? `/events?date=${encodeURIComponent(date)}` : '/events');
}


// ---------------------------------------------------------------------------
// Todos los lugares (para la búsqueda)
// ---------------------------------------------------------------------------
// La API no tiene un listado completo: se piden las categorías y, en paralelo,
// los lugares de cada una (GET /places?name=). El resultado se guarda en memoria
// durante la sesión para no repetir las peticiones. Si algo falla no se guarda
// nada, de modo que «Reintentar» vuelve a pedirlo todo.
let allPlacesCache = null;
let allPlacesRequest = null;

/**
 * @param {object}  options
 * @param {boolean} options.refresh  Ignora la caché y vuelve a pedir los datos.
 * @returns {Promise<{ categories: Array, places: Array }>} Cada lugar lleva
 *          además `category_name`.
 */
export function allPlaces({ refresh = false } = {}) {
    if (allPlacesCache && !refresh) return Promise.resolve(allPlacesCache);
    if (allPlacesRequest && !refresh) return allPlacesRequest;

    const request = (async () => {
        const cats = await categories();
        if (!Array.isArray(cats)) throw new Error('Respuesta de categorías no válida');

        const lists = await Promise.all(cats.map((c) => placesByCategory(String(c.name).toLowerCase())));

        const seen = new Set();
        const places = [];
        lists.forEach((list, i) => {
            if (!Array.isArray(list)) throw new Error('Respuesta de lugares no válida');
            for (const p of list) {
                if (seen.has(p.id)) continue;
                seen.add(p.id);
                places.push({ ...p, category_name: cats[i].name });
            }
        });

        return { categories: cats, places };
    })();

    allPlacesRequest = request;
    request.then(
        (data) => {
            if (allPlacesRequest === request) {
                allPlacesCache = data;
                allPlacesRequest = null;
            }
        },
        () => {
            if (allPlacesRequest === request) allPlacesRequest = null;
        }
    );
    return request;
}
