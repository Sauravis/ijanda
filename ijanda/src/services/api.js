// Cliente de la API de iJanda.
//
// La URL base se puede cambiar con la variable EXPO_PUBLIC_API_URL (por ejemplo,
// la dirección HTTPS del servidor en producción); por defecto, el backend local.
import { expireSession, getToken } from './session';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

export class ApiError extends Error {
    /**
     * @param {number} status Código HTTP (0 si no hubo respuesta).
     * @param {string} message Mensaje de error de la API.
     * @param {object|null} data Cuerpo JSON de la respuesta, si lo hubo.
     */
    constructor(status, message, data = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

/**
 * Petición JSON a la API.
 * - auth: añade «Authorization: Bearer <token>». Si no hay sesión o la API
 *   responde 401, la sesión se borra y la app vuelve a la pantalla de acceso.
 * - Lanza ApiError si la respuesta no es 2xx.
 */
export async function apiRequest(path, { method = 'GET', body, auth = false, signal } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    if (auth) {
        const token = await getToken();
        if (!token) {
            await expireSession();
            throw new ApiError(401, 'Sesión no válida o caducada');
        }
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
    });

    let data = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (auth && response.status === 401) await expireSession();
    if (!response.ok) throw new ApiError(response.status, data?.error || `Error HTTP ${response.status}`, data);
    return data;
}
