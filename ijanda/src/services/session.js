// Sesión del usuario en el dispositivo.
//
// Tras iniciar sesión se guardan el usuario (clave 'user', que leen Perfil y
// Explorar), el token que emite la API y su caducidad. El token solo se envía a
// la API en la cabecera Authorization (ver services/api.js).
//
// Si la API responde 401 (sesión caducada, cerrada o inválida) se borra la
// sesión y se avisa a AppNavigator, que vuelve a la pantalla de acceso.
import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = 'user';
const TOKEN_KEY = 'session_token';
const EXPIRES_KEY = 'session_expires_at';

/** Guarda la respuesta de POST /login: { token, expires_at, user }. */
export async function saveSession({ token, expires_at: expiresAt, user }) {
    await AsyncStorage.multiSet([
        [USER_KEY, JSON.stringify(user)],
        [TOKEN_KEY, token],
        [EXPIRES_KEY, expiresAt ?? ''],
    ]);
}

/**
 * Sesión guardada y vigente, o null. Una sesión antigua (solo con 'user', sin
 * token) o ya caducada no cuenta como sesión.
 * @returns {Promise<{ user: object, token: string, expiresAt: string|null } | null>}
 */
export async function getSession() {
    const values = Object.fromEntries(await AsyncStorage.multiGet([USER_KEY, TOKEN_KEY, EXPIRES_KEY]));
    const token = values[TOKEN_KEY];
    if (!token || !values[USER_KEY]) return null;
    const expiresAt = values[EXPIRES_KEY] || null;
    if (expiresAt && !(Date.parse(expiresAt) > Date.now())) return null;
    try {
        return { user: JSON.parse(values[USER_KEY]), token, expiresAt };
    } catch {
        return null;
    }
}

export async function getToken() {
    return (await getSession())?.token ?? null;
}

export async function clearSession() {
    await AsyncStorage.multiRemove([USER_KEY, TOKEN_KEY, EXPIRES_KEY]);
}

const expiredListeners = new Set();

/** Se llama cuando la sesión deja de ser válida. Devuelve la función para darse de baja. */
export function onSessionExpired(listener) {
    expiredListeners.add(listener);
    return () => expiredListeners.delete(listener);
}

/** Borra la sesión y avisa de que ha caducado (la usa api.js al recibir un 401). */
export async function expireSession() {
    try {
        await clearSession();
    } catch {
        // Aunque no se pueda borrar, la app vuelve a la pantalla de acceso.
    }
    expiredListeners.forEach((listener) => listener());
}
