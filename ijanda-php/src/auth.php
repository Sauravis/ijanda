<?php

declare(strict_types=1);

// Autenticación por token (sesiones en MySQL) y límite de intentos.
//
// - Al iniciar sesión se genera un token aleatorio de 256 bits (random_bytes).
//   El cliente lo recibe una sola vez; en la base de datos solo se guarda su
//   SHA-256 (user_sessions.token_hash), así que una copia de la base de datos no
//   permite suplantar a nadie.
// - Las rutas privadas exigen «Authorization: Bearer <token>» y obtienen el
//   usuario del token, nunca de parámetros enviados por el cliente.
// - Las fechas de sesiones e intentos se guardan en UTC (UTC_TIMESTAMP()).

use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface as RequestHandler;

/** Hash bcrypt de una contraseña aleatoria: se verifica cuando el correo no existe para que el login tarde lo mismo. */
const DUMMY_PASSWORD_HASH = '$2y$12$WjdmCGAxyM0dBUrd4QLmle7I7GPO7.eGKcBF81kvPyHsOM.o4lzWW';

function token_hash(string $token): string
{
    return hash('sha256', $token);
}

/** Duración de las sesiones en horas (SESSION_TTL_HOURS, por defecto 7 días). */
function session_ttl_hours(): int
{
    return app_env_int('SESSION_TTL_HOURS', 168, 1, 24 * 90);
}

/**
 * Crea una sesión para el usuario y devuelve el token en claro (solo esta vez)
 * y su caducidad en formato ISO 8601 (UTC).
 *
 * @return array{token: string, expires_at: string}
 */
function create_session(PDO $db, int $userId): array
{
    $token = bin2hex(random_bytes(32));
    $hours = session_ttl_hours();

    // Limpieza: sesiones caducadas o cerradas de este usuario.
    $db->prepare('DELETE FROM user_sessions WHERE user_id = :user_id
                  AND (expires_at <= UTC_TIMESTAMP() OR revoked_at IS NOT NULL)')
        ->execute(['user_id' => $userId]);

    $db->prepare('INSERT INTO user_sessions (user_id, token_hash, created_at, expires_at)
                  VALUES (:user_id, :token_hash, UTC_TIMESTAMP(), UTC_TIMESTAMP() + INTERVAL :hours HOUR)')
        ->execute(['user_id' => $userId, 'token_hash' => token_hash($token), 'hours' => $hours]);

    $stmt = $db->prepare('SELECT expires_at FROM user_sessions WHERE token_hash = :token_hash');
    $stmt->execute(['token_hash' => token_hash($token)]);
    $expires = (string) $stmt->fetchColumn();

    return ['token' => $token, 'expires_at' => str_replace(' ', 'T', $expires) . 'Z'];
}

/**
 * Middleware de rutas privadas: valida el token y añade a la petición los
 * atributos «user» (id, username, email, registration_date) y «session_id».
 */
function require_auth(ContainerInterface $container): callable
{
    return function (Request $request, RequestHandler $handler) use ($container): Response {
        $unauthorized = new ApiError(401, 'Sesión no válida o caducada', [], ['WWW-Authenticate' => 'Bearer']);

        if (preg_match('/^Bearer ([a-f0-9]{64})$/', $request->getHeaderLine('Authorization'), $m) !== 1) {
            throw $unauthorized;
        }

        $db = $container->get('db');
        $stmt = $db->prepare('SELECT s.id AS session_id, u.id, u.username, u.email, u.registration_date
                              FROM user_sessions s
                              JOIN users u ON u.id = s.user_id
                              WHERE s.token_hash = :token_hash
                                AND s.revoked_at IS NULL
                                AND s.expires_at > UTC_TIMESTAMP()
                              LIMIT 1');
        $stmt->execute(['token_hash' => token_hash($m[1])]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) {
            throw $unauthorized;
        }

        $db->prepare('UPDATE user_sessions SET last_used_at = UTC_TIMESTAMP() WHERE id = :id')
            ->execute(['id' => $row['session_id']]);

        $sessionId = (int) $row['session_id'];
        unset($row['session_id']);
        $row['id'] = (int) $row['id'];

        return $handler->handle(
            $request->withAttribute('user', $row)->withAttribute('session_id', $sessionId)
        );
    };
}

// ---------------------------------------------------------------------------
// Límite de intentos (tabla auth_attempts)
// ---------------------------------------------------------------------------
// Cada intento guarda la acción, el SHA-256 de su «sujeto» (un correo o una IP;
// así la tabla no contiene datos personales en claro) y la hora.

function attempt_subject(string $action, string $subject): string
{
    return hash('sha256', $action . '|' . $subject);
}

/** Intentos de $action para $subject en los últimos $windowSeconds segundos. */
function count_attempts(PDO $db, string $action, string $subject, int $windowSeconds): int
{
    $stmt = $db->prepare('SELECT COUNT(*) FROM auth_attempts
                          WHERE action = :action AND subject_hash = :subject
                            AND attempted_at > UTC_TIMESTAMP() - INTERVAL :window SECOND');
    $stmt->execute([
        'action' => $action,
        'subject' => attempt_subject($action, $subject),
        'window' => $windowSeconds,
    ]);
    return (int) $stmt->fetchColumn();
}

function record_attempt(PDO $db, string $action, string $subject): void
{
    $db->prepare('INSERT INTO auth_attempts (action, subject_hash, attempted_at)
                  VALUES (:action, :subject, UTC_TIMESTAMP())')
        ->execute(['action' => $action, 'subject' => attempt_subject($action, $subject)]);

    // Limpieza: los intentos de hace más de un día ya no cuentan para ningún límite.
    $db->exec('DELETE FROM auth_attempts WHERE attempted_at < UTC_TIMESTAMP() - INTERVAL 1 DAY');
}

function clear_attempts(PDO $db, string $action, string $subject): void
{
    $db->prepare('DELETE FROM auth_attempts WHERE action = :action AND subject_hash = :subject')
        ->execute(['action' => $action, 'subject' => attempt_subject($action, $subject)]);
}

function too_many_attempts(int $windowSeconds): ApiError
{
    return new ApiError(
        429,
        'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
        [],
        ['Retry-After' => (string) $windowSeconds]
    );
}
