<?php

declare(strict_types=1);

// Utilidades comunes de la API: configuración, respuestas JSON y validación.

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

/**
 * Error controlado de la API: el manejador de errores lo convierte en una
 * respuesta JSON con este código HTTP, sin detalles internos.
 */
final class ApiError extends RuntimeException
{
    /**
     * @param array<string, mixed>  $extra   Datos adicionales del cuerpo (p. ej. errores por campo).
     * @param array<string, string> $headers Cabeceras adicionales (p. ej. Retry-After).
     */
    public function __construct(
        public readonly int $status,
        string $message,
        public readonly array $extra = [],
        public readonly array $headers = []
    ) {
        parent::__construct($message, $status);
    }
}

/**
 * Variable de configuración; $default si no existe o está vacía. El entorno del
 * proceso tiene prioridad sobre .env (p. ej. para arrancar las pruebas contra
 * una base de datos temporal sin tocar .env).
 */
function app_env(string $key, ?string $default = null): ?string
{
    $value = getenv($key);
    if ($value === false || $value === '') {
        $value = $_ENV[$key] ?? $_SERVER[$key] ?? null;
    }
    if ($value === false || $value === null || $value === '') {
        return $default;
    }
    return is_string($value) ? $value : $default;
}

/** Entero de configuración dentro de unos límites; si no es válido, se usa $default. */
function app_env_int(string $key, int $default, int $min = 1, int $max = 1000000): int
{
    $value = filter_var(app_env($key), FILTER_VALIDATE_INT);
    return ($value === false || $value < $min || $value > $max) ? $default : $value;
}

function app_debug(): bool
{
    return filter_var(app_env('APP_DEBUG', 'false'), FILTER_VALIDATE_BOOLEAN);
}

/** Respuesta JSON. */
function json_response(Response $response, mixed $data, int $status = 200): Response
{
    $response->getBody()->write(json_encode($data, JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE));
    return $response
        ->withStatus($status)
        ->withHeader('Content-Type', 'application/json; charset=utf-8');
}

/** Identificador entero positivo (tipo INT de MySQL) o null si no lo es. Acepta 5 y "5", no 5.0, "05" ni "5a". */
function positive_int(mixed $value): ?int
{
    if (is_int($value)) {
        return ($value > 0 && $value <= 2147483647) ? $value : null;
    }
    if (is_string($value) && preg_match('/^[1-9][0-9]{0,9}$/', $value) === 1) {
        $number = (int) $value;
        return $number <= 2147483647 ? $number : null;
    }
    return null;
}

/** Identificador obligatorio: devuelve el entero o lanza un 400. */
function require_positive_int(mixed $value, string $field): int
{
    $id = positive_int($value);
    if ($id === null) {
        throw new ApiError(400, "El parámetro '$field' debe ser un número entero positivo");
    }
    return $id;
}

/** Cuerpo JSON de la petición como objeto; 400 si falta o no es un objeto. */
function json_body(Request $request): array
{
    $body = $request->getParsedBody();
    if (is_object($body)) {
        $body = (array) $body;
    }
    if (!is_array($body) || ($body !== [] && array_is_list($body))) {
        throw new ApiError(400, 'El cuerpo de la petición debe ser un objeto JSON');
    }
    return $body;
}

/** Cadena de texto obligatoria (sin recortar); 400 si falta, no es texto o supera $maxBytes. */
function require_string(array $data, string $field, int $maxBytes): string
{
    $value = $data[$field] ?? null;
    if (!is_string($value) || $value === '') {
        throw new ApiError(400, "El campo '$field' es obligatorio");
    }
    if (strlen($value) > $maxBytes || !mb_check_encoding($value, 'UTF-8')) {
        throw new ApiError(400, "El campo '$field' no es válido");
    }
    return $value;
}

/** IP del cliente. Solo REMOTE_ADDR: X-Forwarded-For lo puede falsificar cualquiera. */
function client_ip(Request $request): string
{
    $ip = $request->getServerParams()['REMOTE_ADDR'] ?? '';
    return is_string($ip) && $ip !== '' ? $ip : 'desconocida';
}
