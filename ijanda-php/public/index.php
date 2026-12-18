<?php

declare(strict_types=1);

use DI\Container;
use Slim\Factory\AppFactory;

// Ningún aviso ni error de PHP llega al cliente: se registran en el log del
// servidor y la API responde con JSON (ver src/security.php).
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);
if (function_exists('header_remove')) {
    header_remove('X-Powered-By');   // no revelar la versión de PHP
}

// Los avisos (warnings, notices) se convierten en excepciones para que el
// manejador de errores los trate como un 500 sin detalles. Los avisos de
// obsolescencia de las librerías solo se registran.
set_error_handler(static function (int $severity, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $severity)) {
        return false;
    }
    if (in_array($severity, [E_DEPRECATED, E_USER_DEPRECATED], true)) {
        error_log("[iJanda API] Obsoleto: $message en $file:$line");
        return true;
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});

require __DIR__ . '/../vendor/autoload.php';
require __DIR__ . '/../src/support.php';
require __DIR__ . '/../src/security.php';
require __DIR__ . '/../src/auth.php';

// Variables de entorno de .env. Las que ya estén definidas en el entorno del
// proceso tienen prioridad (útil para pruebas con otra base de datos).
Dotenv\Dotenv::createImmutable(__DIR__ . '/../')->safeLoad();

$container = new Container();
AppFactory::setContainer($container);
$app = AppFactory::create();
$factory = $app->getResponseFactory();

// Conexión a la base de datos
(require __DIR__ . '/../src/db.php')($container);

// Middleware. Slim los ejecuta en orden inverso: el último añadido es el más externo.
//   cabeceras de seguridad → CORS → errores → routing → body parsing → ruta
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();
$errorMiddleware = $app->addErrorMiddleware(app_debug(), true, true);
$errorMiddleware->setDefaultErrorHandler(json_error_handler($factory));
$app->add(cors_middleware($factory, cors_allowed_origins()));
$app->add(security_headers_middleware());

// Rutas
(require __DIR__ . '/../src/routes.php')($app);

$app->run();
