<?php

declare(strict_types=1);

// Seguridad HTTP de la API: CORS, cabeceras y respuestas de error en JSON.

use Psr\Http\Message\ResponseFactoryInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface as RequestHandler;
use Slim\Exception\HttpException;
use Slim\Exception\HttpMethodNotAllowedException;
use Slim\Exception\HttpNotFoundException;

/** Métodos que implementa la API (los únicos que se anuncian en CORS). */
const API_METHODS = 'GET, POST, DELETE, OPTIONS';

/**
 * Orígenes permitidos para navegadores, desde CORS_ALLOWED_ORIGINS (separados por comas).
 * Por defecto, solo el servidor de desarrollo web de Expo.
 *
 * @return string[]
 */
function cors_allowed_origins(): array
{
    $configured = app_env('CORS_ALLOWED_ORIGINS', 'http://localhost:8081,http://127.0.0.1:8081');
    $origins = array_map(static fn ($o) => rtrim(trim($o), '/'), explode(',', (string) $configured));
    return array_values(array_filter($origins, static fn ($o) => $o !== '' && $o !== '*'));
}

/**
 * CORS: solo los orígenes configurados reciben Access-Control-Allow-Origin.
 * Las peticiones de un navegador con un origen no permitido se rechazan (403)
 * antes de llegar a las rutas. Las apps nativas no envían Origin y no se ven
 * afectadas. Las peticiones OPTIONS (preflight) se responden aquí con 204.
 */
function cors_middleware(ResponseFactoryInterface $factory, array $allowedOrigins): callable
{
    return function (Request $request, RequestHandler $handler) use ($factory, $allowedOrigins): Response {
        $origin = $request->getHeaderLine('Origin');
        $hasOrigin = $origin !== '';
        $allowed = $hasOrigin && in_array($origin, $allowedOrigins, true);

        if ($hasOrigin && !$allowed) {
            return json_response($factory->createResponse(), ['error' => 'Origen no permitido'], 403)
                ->withHeader('Vary', 'Origin');
        }

        $response = $request->getMethod() === 'OPTIONS'
            ? $factory->createResponse(204)->withHeader('Allow', API_METHODS)
            : $handler->handle($request);

        if ($allowed) {
            $response = $response
                ->withHeader('Access-Control-Allow-Origin', $origin)
                ->withHeader('Access-Control-Allow-Methods', API_METHODS)
                ->withHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
                ->withHeader('Access-Control-Max-Age', '600');
        }
        return $response->withAddedHeader('Vary', 'Origin');
    };
}

/** Cabeceras de seguridad comunes a todas las respuestas. */
function security_headers_middleware(): callable
{
    return function (Request $request, RequestHandler $handler): Response {
        if (function_exists('header_remove')) {
            header_remove('X-Powered-By');
        }
        return $handler->handle($request)
            ->withHeader('X-Content-Type-Options', 'nosniff')
            ->withHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
            ->withHeader('Referrer-Policy', 'no-referrer')
            ->withHeader('Cache-Control', 'no-store');
    };
}

/**
 * Manejador de errores de Slim: siempre JSON y sin rutas, trazas ni mensajes
 * internos para el cliente (salvo con APP_DEBUG=true). Los errores 500 se
 * registran en el log del servidor.
 */
function json_error_handler(ResponseFactoryInterface $factory): callable
{
    return function (Request $request, Throwable $error) use ($factory): Response {
        $headers = [];
        $extra = [];

        if ($error instanceof ApiError) {
            $status = $error->status;
            $message = $error->getMessage();
            $extra = $error->extra;
            $headers = $error->headers;
        } elseif ($error instanceof HttpNotFoundException) {
            $status = 404;
            $message = 'Recurso no encontrado';
        } elseif ($error instanceof HttpMethodNotAllowedException) {
            $status = 405;
            $message = 'Método no permitido';
            $headers['Allow'] = implode(', ', $error->getAllowedMethods());
        } elseif ($error instanceof HttpException) {
            $status = $error->getCode() >= 400 && $error->getCode() < 600 ? $error->getCode() : 500;
            $message = $status >= 500 ? 'Error interno del servidor' : 'Petición no válida';
        } else {
            $status = 500;
            $message = 'Error interno del servidor';
            error_log('[iJanda API] ' . get_class($error) . ': ' . $error->getMessage()
                . ' en ' . $error->getFile() . ':' . $error->getLine());
            if (app_debug()) {
                $extra['detail'] = $error->getMessage();
            }
        }

        $response = json_response($factory->createResponse(), ['error' => $message] + $extra, $status);
        foreach ($headers as $name => $value) {
            $response = $response->withHeader($name, $value);
        }
        return $response;
    };
}
