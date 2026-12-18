// src/services/authService.js
//
// Las funciones devuelven la respuesta del servidor si todo va bien y, si no,
// lanzan un AuthError con un `kind` que indica qué ha fallado. La pantalla
// traduce ese `kind` a un mensaje en español con getAuthErrorMessage().

import { API_URL, apiRequest } from './api';
import { clearSession } from './session';

// Si el servidor no contesta en este tiempo, se trata como error de conexión.
const REQUEST_TIMEOUT_MS = 15000;

export class AuthError extends Error {
    /**
     * @param {'network'|'credentials'|'invalid'|'duplicate'|'rate'|'server'|'storage'} kind
     * @param {number} [status] Código HTTP, si lo hubo.
     */
    constructor(kind, status) {
        super(kind);
        this.name = 'AuthError';
        this.kind = kind;
        this.status = status;
    }
}

async function postJson(path, body) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: controller?.signal,
        });
    } catch {
        // Servidor apagado, sin red, CORS bloqueado o tiempo agotado.
        throw new AuthError('network');
    } finally {
        if (timer) clearTimeout(timer);
    }

    // El cuerpo puede no ser JSON (por ejemplo, la página de error de un 500).
    let data = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    return { status: response.status, ok: response.ok, data };
}

export async function login(email, password) {
    const { status, ok, data } = await postJson('/login', { email, password });

    if (status === 401) throw new AuthError('credentials', status);
    if (status === 400) throw new AuthError('invalid', status);
    if (status === 429) throw new AuthError('rate', status);
    if (!ok || !data?.success || !data.user || !data.token) throw new AuthError('server', status);

    return data;
}

export async function register(username, email, password) {
    const { status, ok, data } = await postJson('/users', { username, email, password });

    if (status === 400 || status === 422) throw new AuthError('invalid', status);
    if (status === 409) throw new AuthError('duplicate', status);
    if (status === 429) throw new AuthError('rate', status);
    if (!ok || !data?.success) throw new AuthError('server', status);

    return data;
}

/**
 * Cierra la sesión: la invalida en el servidor (si hay conexión) y la borra del
 * dispositivo en cualquier caso.
 */
export async function logout() {
    try {
        await apiRequest('/logout', { method: 'POST', auth: true });
    } catch {
        // Sin conexión o sesión ya caducada: basta con borrarla localmente.
    } finally {
        await clearSession();
    }
}

const MESSAGES = {
    network: 'No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.',
    storage: 'No se pudo guardar la sesión en este dispositivo. Inténtalo de nuevo.',
    login: {
        credentials: 'Correo o contraseña incorrectos.',
        invalid: 'Introduce tu correo electrónico y tu contraseña.',
        rate: 'Demasiados intentos de inicio de sesión. Espera unos minutos e inténtalo de nuevo.',
        server: 'No se pudo iniciar sesión por un problema del servidor. Inténtalo de nuevo más tarde.',
    },
    register: {
        invalid: 'Revisa los datos del formulario e inténtalo de nuevo.',
        duplicate: 'Ese correo o ese nombre de usuario ya están registrados.',
        rate: 'Se han creado demasiadas cuentas desde esta conexión. Inténtalo de nuevo más tarde.',
        server: 'No se pudo crear la cuenta por un problema del servidor. Inténtalo de nuevo más tarde.',
    },
};

/**
 * Mensaje en español para mostrar al usuario.
 * @param {unknown} error
 * @param {'login'|'register'} mode
 */
export function getAuthErrorMessage(error, mode) {
    const kind = error instanceof AuthError ? error.kind : 'server';
    if (kind === 'network' || kind === 'storage') return MESSAGES[kind];
    return MESSAGES[mode][kind] ?? MESSAGES[mode].server;
}
