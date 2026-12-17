export async function categories() {
    try {
        const response = await fetch('http://localhost:8000/categories', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) throw new Error('Error en el login');

        return await response.json(); // datos del usuario o token
    } catch (error) {
        throw error;
    }
}

export async function placesByCategory(name) {
    try {
        const response = await fetch(`http://localhost:8000/places?name=${encodeURIComponent(name)}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) throw new Error('Error al obtener lugares');

        return await response.json();
    } catch (error) {
        throw error;
    }
}

export async function place(id) {
    try {
        const response = await fetch(`http://localhost:8000/place?id=${encodeURIComponent(id)}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) throw new Error('Error al obtener lugares');

        return await response.json();
    } catch (error) {
        throw error;
    }
}

export async function favoritePlaces(id) {
    try {
        const response = await fetch(`http://localhost:8000/favorites?id=${encodeURIComponent(id)}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) throw new Error('Error al obtener lugares');

        return await response.json();
    } catch (error) {
        throw error;
    }
}

export async function addFavorites(user_id, place_id) {
    try {
        const response = await fetch(`http://localhost:8000/favorites`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id, place_id }),
        });

        if (!response.ok) throw new Error('Error al obtener lugares');

        return await response.json();
    } catch (error) {
        throw error;
    }
}

// Verifica si un lugar ya está en favoritos
export async function isFavorite(user_id, place_id) {
    try {
        const response = await fetch(`http://localhost:8000/favorites/check?user_id=${user_id}&place_id=${place_id}`);
        if (!response.ok) throw new Error('Error comprobando favorito');
        return await response.json(); // { is_favorite: true/false }
    } catch (error) {
        throw error;
    }
}

// Elimina un lugar de favoritos
export async function removeFavorite(user_id, place_id) {
    try {
        const response = await fetch(`http://localhost:8000/favorites`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id, place_id }),
        });
        if (!response.ok) throw new Error('Error eliminando favorito');
        return await response.json(); // { success: true }
    } catch (error) {
        throw error;
    }
}

export async function placesByIds(ids) {
    const response = await fetch('http://localhost:8000/places/by-ids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
    });

    if (!response.ok) {
        throw new Error('Error cargando lugares');
    }

    return await response.json();
}

export async function eventPlaces(date) {
    try {
        const url = date
            ? `http://localhost:8000/events?date=${encodeURIComponent(date)}`
            : 'http://localhost:8000/events';

        const response = await fetch(url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) throw new Error('Error al obtener eventos');

        return await response.json();
    } catch (error) {
        throw error;
    }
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
