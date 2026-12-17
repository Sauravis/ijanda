// src/services/authService.js
//
// Las funciones devuelven la respuesta del servidor si todo va bien y, si no,
// lanzan un AuthError con un `kind` que indica qué ha fallado. La pantalla
// traduce ese `kind` a un mensaje en español con getAuthErrorMessage().

const API_URL = 'http://localhost:8000';

// Si el servidor no contesta en este tiempo, se trata como error de conexión.
const REQUEST_TIMEOUT_MS = 15000;

export class AuthError extends Error {
    /**
     * @param {'network'|'credentials'|'invalid'|'server'|'storage'} kind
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
    if (!ok || !data?.success || !data.user) throw new AuthError('server', status);

    return data;
}

export async function register(username, email, password) {
    const { status, ok, data } = await postJson('/users', { username, email, password });

    if (status === 400 || status === 422) throw new AuthError('invalid', status);
    if (!ok || !data?.success) throw new AuthError('server', status);

    return data;
}

const MESSAGES = {
    network: 'No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.',
    storage: 'No se pudo guardar la sesión en este dispositivo. Inténtalo de nuevo.',
    login: {
        credentials: 'Correo o contraseña incorrectos.',
        invalid: 'Introduce tu correo electrónico y tu contraseña.',
        server: 'No se pudo iniciar sesión por un problema del servidor. Inténtalo de nuevo más tarde.',
    },
    register: {
        invalid: 'Revisa los datos del formulario e inténtalo de nuevo.',
        // El servidor responde 500 tanto si el correo o el usuario ya existen como
        // ante otros fallos, así que no se puede afirmar cuál de los dos ha sido.
        server: 'No se pudo crear la cuenta. Es posible que el correo o el nombre de usuario ya estén registrados.',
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
