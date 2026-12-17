<?php

use Slim\Factory\AppFactory;
use DI\Container;

require __DIR__ . '/../vendor/autoload.php';

// Cargar variables de entorno
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/../');
$dotenv->load();

// Crear contenedor
$container = new Container();
AppFactory::setContainer($container);

// Crear app
$app = AppFactory::create();

// Modo depuración: solo se activa con APP_DEBUG=true en .env (por defecto, false)
$debug = filter_var($_ENV['APP_DEBUG'] ?? false, FILTER_VALIDATE_BOOLEAN);

// Middleware (Slim 4 los ejecuta en orden inverso: el último añadido es el más externo)
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();
// El middleware de errores va después del de routing y body parsing para capturar sus errores.
// El de CORS (añadido en routes.php) queda por fuera, así las respuestas de error también llevan cabeceras CORS.
$app->addErrorMiddleware($debug, true, $debug);

// Inyectar conexión a DB
(require __DIR__ . '/../src/db.php')($container);

// Rutas
(require __DIR__ . '/../src/routes.php')($app);

$app->run();
