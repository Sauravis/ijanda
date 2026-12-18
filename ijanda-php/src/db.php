<?php

declare(strict_types=1);

use Psr\Container\ContainerInterface;

return function (ContainerInterface $container) {
    $container->set('db', function () {
        $host = app_env('DB_HOST');
        $dbname = app_env('DB_NAME');
        $user = app_env('DB_USER');
        $pass = app_env('DB_PASS', '');
        if ($host === null || $dbname === null || $user === null) {
            throw new RuntimeException('Falta la configuración de la base de datos (DB_HOST, DB_NAME, DB_USER) en .env');
        }

        $dsn = "mysql:host=$host;dbname=$dbname;charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,   // sentencias preparadas reales en el servidor MySQL
        ];

        return new PDO($dsn, $user, $pass, $options);
    });
};
