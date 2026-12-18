<?php

declare(strict_types=1);

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;
use Slim\Routing\RouteCollectorProxy;

// Límites de abuso (configurables en .env).
const LOGIN_WINDOW_SECONDS = 900;        // 15 minutos
const REGISTER_WINDOW_SECONDS = 3600;    // 1 hora
const MAX_IDS_PER_REQUEST = 50;          // POST /places/by-ids

// Reglas del registro (alineadas con la tabla users y con bcrypt).
const USERNAME_MIN = 3;
const USERNAME_MAX = 50;
const EMAIL_MAX = 255;
const PASSWORD_MIN = 8;
const PASSWORD_MAX_BYTES = 72;           // bcrypt ignora lo que pase de 72 bytes

return function (App $app) {
    $container = $app->getContainer();

    $app->get('/', function (Request $request, Response $response) {
        return json_response($response, ['status' => 'ok']);
    });

    // -----------------------------------------------------------------------
    // Inicio de sesión: devuelve un token de sesión (ver src/auth.php).
    // El mismo error para correo inexistente y contraseña incorrecta.
    // -----------------------------------------------------------------------
    $app->post('/login', function (Request $request, Response $response) {
        $db = $this->get('db');
        $data = json_body($request);
        $email = mb_strtolower(trim(require_string($data, 'email', 1024)));
        $password = require_string($data, 'password', 4096);

        $ip = client_ip($request);
        $maxPerEmail = app_env_int('LOGIN_MAX_FAILURES_PER_EMAIL', 5);
        $maxPerIp = app_env_int('LOGIN_MAX_FAILURES_PER_IP', 20);
        if (count_attempts($db, 'login_email', $email, LOGIN_WINDOW_SECONDS) >= $maxPerEmail
            || count_attempts($db, 'login_ip', $ip, LOGIN_WINDOW_SECONDS) >= $maxPerIp) {
            throw too_many_attempts(LOGIN_WINDOW_SECONDS);
        }

        $stmt = $db->prepare('SELECT id, username, email, password, registration_date
                              FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        // Si el usuario no existe se verifica igualmente un hash ficticio: así la
        // respuesta tarda lo mismo y no revela qué correos están registrados.
        $valid = password_verify($password, $user ? $user['password'] : DUMMY_PASSWORD_HASH);
        if (!$user || !$valid) {
            record_attempt($db, 'login_email', $email);
            record_attempt($db, 'login_ip', $ip);
            throw new ApiError(401, 'Correo o contraseña incorrectos');
        }

        clear_attempts($db, 'login_email', $email);
        $session = create_session($db, (int) $user['id']);

        return json_response($response, [
            'success' => true,
            'token' => $session['token'],
            'expires_at' => $session['expires_at'],
            'user' => [
                'id' => (int) $user['id'],
                'username' => $user['username'],
                'email' => $user['email'],
                'registration_date' => $user['registration_date'],
            ],
        ]);
    });

    // -----------------------------------------------------------------------
    // Registro: validación completa en el servidor; 400 datos no válidos,
    // 409 correo o usuario ya registrados, 429 demasiados registros desde la IP.
    // -----------------------------------------------------------------------
    $app->post('/users', function (Request $request, Response $response) {
        $db = $this->get('db');
        $data = json_body($request);

        $fields = [];
        $username = $data['username'] ?? null;
        $email = $data['email'] ?? null;
        $password = $data['password'] ?? null;

        if (!is_string($username) || trim($username) === '') {
            $fields['username'] = 'El nombre de usuario es obligatorio';
        } else {
            $username = trim($username);
            if (!mb_check_encoding($username, 'UTF-8') || preg_match('/\p{C}/u', $username) === 1) {
                $fields['username'] = 'El nombre de usuario contiene caracteres no válidos';
            } elseif (mb_strlen($username) < USERNAME_MIN || mb_strlen($username) > USERNAME_MAX) {
                $fields['username'] = 'El nombre de usuario debe tener entre ' . USERNAME_MIN . ' y ' . USERNAME_MAX . ' caracteres';
            }
        }

        if (!is_string($email) || trim($email) === '') {
            $fields['email'] = 'El correo es obligatorio';
        } else {
            $email = mb_strtolower(trim($email));
            if (strlen($email) > EMAIL_MAX || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
                $fields['email'] = 'El correo no es válido';
            }
        }

        if (!is_string($password) || $password === '') {
            $fields['password'] = 'La contraseña es obligatoria';
        } elseif (!mb_check_encoding($password, 'UTF-8') || mb_strlen($password) < PASSWORD_MIN) {
            $fields['password'] = 'La contraseña debe tener al menos ' . PASSWORD_MIN . ' caracteres';
        } elseif (strlen($password) > PASSWORD_MAX_BYTES) {
            $fields['password'] = 'La contraseña no puede ocupar más de ' . PASSWORD_MAX_BYTES . ' bytes';
        }

        if ($fields) {
            throw new ApiError(400, 'Datos de registro no válidos', ['fields' => $fields]);
        }

        $ip = client_ip($request);
        if (count_attempts($db, 'register_ip', $ip, REGISTER_WINDOW_SECONDS) >= app_env_int('REGISTER_MAX_PER_IP', 5)) {
            throw too_many_attempts(REGISTER_WINDOW_SECONDS);
        }
        record_attempt($db, 'register_ip', $ip);

        $duplicate = new ApiError(409, 'El correo o el nombre de usuario ya están registrados');
        $stmt = $db->prepare('SELECT 1 FROM users WHERE email = :email OR username = :username LIMIT 1');
        $stmt->execute(['email' => $email, 'username' => $username]);
        if ($stmt->fetchColumn()) {
            throw $duplicate;
        }

        try {
            $db->prepare('INSERT INTO users (username, email, password, registration_date)
                          VALUES (:username, :email, :password, NOW())')
                ->execute([
                    'username' => $username,
                    'email' => $email,
                    'password' => password_hash($password, PASSWORD_DEFAULT),
                ]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {   // registro simultáneo con los mismos datos
                throw $duplicate;
            }
            throw $e;
        }

        return json_response($response, ['success' => true], 201);
    });

    // -----------------------------------------------------------------------
    // Sesión actual y cierre de sesión (requieren token).
    // -----------------------------------------------------------------------
    $app->group('', function (RouteCollectorProxy $group) {
        $group->get('/me', function (Request $request, Response $response) {
            return json_response($response, ['user' => $request->getAttribute('user')]);
        });

        $group->post('/logout', function (Request $request, Response $response) {
            $this->get('db')
                ->prepare('UPDATE user_sessions SET revoked_at = UTC_TIMESTAMP() WHERE id = :id')
                ->execute(['id' => $request->getAttribute('session_id')]);
            return json_response($response, ['success' => true]);
        });

        // -------------------------------------------------------------------
        // Favoritos: siempre del usuario del token. Cualquier user_id o id que
        // envíe el cliente se ignora.
        // -------------------------------------------------------------------
        $group->get('/favorites', function (Request $request, Response $response) {
            $stmt = $this->get('db')->prepare('SELECT places.* FROM places
                                               INNER JOIN favorites ON places.id = favorites.place_id
                                               WHERE favorites.user_id = :user_id
                                               ORDER BY favorites.favorite_id');
            $stmt->execute(['user_id' => $request->getAttribute('user')['id']]);
            return json_response($response, $stmt->fetchAll(PDO::FETCH_ASSOC));
        });

        $group->post('/favorites', function (Request $request, Response $response) {
            $db = $this->get('db');
            $userId = $request->getAttribute('user')['id'];
            $placeId = require_positive_int(json_body($request)['place_id'] ?? null, 'place_id');

            $exists = $db->prepare('SELECT 1 FROM places WHERE id = :id');
            $exists->execute(['id' => $placeId]);
            if (!$exists->fetchColumn()) {
                throw new ApiError(404, 'Lugar no encontrado');
            }

            try {
                $insert = $db->prepare('INSERT INTO favorites (user_id, place_id)
                                        SELECT :user_id, :place_id FROM DUAL
                                        WHERE NOT EXISTS (SELECT 1 FROM favorites
                                                          WHERE user_id = :user_id_check AND place_id = :place_id_check)');
                $insert->execute([
                    'user_id' => $userId, 'place_id' => $placeId,
                    'user_id_check' => $userId, 'place_id_check' => $placeId,
                ]);
                $created = $insert->rowCount() > 0;
            } catch (PDOException $e) {
                if ($e->getCode() !== '23000') {   // 23000: ya guardado en una petición simultánea
                    throw $e;
                }
                $created = false;
            }

            return json_response($response, ['success' => true, 'created' => $created], $created ? 201 : 200);
        });

        $group->get('/favorites/check', function (Request $request, Response $response) {
            $placeId = require_positive_int($request->getQueryParams()['place_id'] ?? null, 'place_id');
            $stmt = $this->get('db')->prepare('SELECT COUNT(*) FROM favorites
                                               WHERE user_id = :user_id AND place_id = :place_id');
            $stmt->execute(['user_id' => $request->getAttribute('user')['id'], 'place_id' => $placeId]);
            return json_response($response, ['is_favorite' => (int) $stmt->fetchColumn() > 0]);
        });

        $group->delete('/favorites', function (Request $request, Response $response) {
            // place_id en el cuerpo JSON (como envía la app) o en la URL.
            $body = $request->getParsedBody();
            $raw = is_array($body) && array_key_exists('place_id', $body)
                ? $body['place_id']
                : ($request->getQueryParams()['place_id'] ?? null);
            $placeId = require_positive_int($raw, 'place_id');

            $stmt = $this->get('db')->prepare('DELETE FROM favorites WHERE user_id = :user_id AND place_id = :place_id');
            $stmt->execute(['user_id' => $request->getAttribute('user')['id'], 'place_id' => $placeId]);
            return json_response($response, ['success' => true, 'deleted' => $stmt->rowCount() > 0]);
        });
    })->add(require_auth($container));

    // -----------------------------------------------------------------------
    // Datos públicos (sin sesión).
    // -----------------------------------------------------------------------
    $app->get('/categories', function (Request $request, Response $response) {
        $stmt = $this->get('db')->query('SELECT * FROM categories');
        return json_response($response, $stmt->fetchAll(PDO::FETCH_ASSOC));
    });

    $app->get('/places', function (Request $request, Response $response) {
        $db = $this->get('db');
        $name = $request->getQueryParams()['name'] ?? null;
        if (!is_string($name) || trim($name) === '' || mb_strlen($name) > 100 || !mb_check_encoding($name, 'UTF-8')) {
            throw new ApiError(400, "El parámetro 'name' (nombre de la categoría) es obligatorio");
        }

        $stmt = $db->prepare('SELECT id FROM categories WHERE LOWER(name) = :name');
        $stmt->execute(['name' => mb_strtolower($name)]);
        $categoryId = $stmt->fetchColumn();
        if ($categoryId === false) {
            throw new ApiError(404, 'Categoría no encontrada');
        }

        $stmt = $db->prepare('SELECT * FROM places WHERE category_id = :category_id');
        $stmt->execute(['category_id' => $categoryId]);
        return json_response($response, $stmt->fetchAll(PDO::FETCH_ASSOC));
    });

    $app->post('/places/by-ids', function (Request $request, Response $response) {
        $ids = json_body($request)['ids'] ?? null;
        if (!is_array($ids) || $ids === [] || !array_is_list($ids)) {
            throw new ApiError(400, "El campo 'ids' debe ser una lista de identificadores");
        }
        if (count($ids) > MAX_IDS_PER_REQUEST) {
            throw new ApiError(400, 'Se admiten como máximo ' . MAX_IDS_PER_REQUEST . ' identificadores por petición');
        }
        $ids = array_values(array_unique(array_map(static fn ($id) => require_positive_int($id, 'ids'), $ids)));

        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $this->get('db')->prepare("SELECT places.*, categories.name AS category_name
                                           FROM places
                                           JOIN categories ON places.category_id = categories.id
                                           WHERE places.id IN ($placeholders)");
        $stmt->execute($ids);
        return json_response($response, $stmt->fetchAll(PDO::FETCH_ASSOC));
    });

    $app->get('/place', function (Request $request, Response $response) {
        $id = require_positive_int($request->getQueryParams()['id'] ?? null, 'id');
        $stmt = $this->get('db')->prepare('SELECT p.*, c.name AS category_name
                                           FROM places p
                                           LEFT JOIN categories c ON p.category_id = c.id
                                           WHERE p.id = :id');
        $stmt->execute(['id' => $id]);
        $place = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$place) {
            throw new ApiError(404, 'Lugar no encontrado');
        }
        return json_response($response, $place);
    });

    // Agenda de eventos (modelo de la migración 003).
    //
    // Filtros opcionales, todos con formato AAAA-MM-DD:
    //   ?date=  eventos que se celebran ese día (incluye los de varios días)
    //   ?from=  eventos que terminan ese día o después
    //   ?to=    eventos que empiezan ese día o antes
    // Un evento sin end_date dura un solo día.
    //
    // Compatibilidad: `date` es un alias de start_date para el frontend actual;
    // se retirará cuando la app use start_date / end_date.
    $app->get('/events', function (Request $request, Response $response, $args) {
        $db = $this->get('db');
        $params = $request->getQueryParams();

        $jsonError = function (string $message) use ($response) {
            $response->getBody()->write(json_encode(['error' => $message]));
            return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
        };

        // Fecha real del calendario con formato AAAA-MM-DD.
        $isValidDate = function ($value): bool {
            if (!is_string($value) || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $value, $m)) {
                return false;
            }
            return checkdate((int) $m[2], (int) $m[3], (int) $m[1]);
        };

        $where = [];
        $bindings = [];
        foreach (['date', 'from', 'to'] as $name) {
            if (!array_key_exists($name, $params)) {
                continue;
            }
            if (!$isValidDate($params[$name])) {
                return $jsonError("El parámetro '$name' debe ser una fecha válida con formato AAAA-MM-DD");
            }
            $bindings[":$name"] = $params[$name];
        }
        if (isset($bindings[':from'], $bindings[':to']) && $bindings[':from'] > $bindings[':to']) {
            return $jsonError("'from' no puede ser posterior a 'to'");
        }

        if (isset($bindings[':date'])) {
            // Cada marcador se usa una sola vez (no depende de la emulación de PDO).
            $bindings[':date_end'] = $bindings[':date'];
            $where[] = 'events.start_date <= :date AND COALESCE(events.end_date, events.start_date) >= :date_end';
        }
        if (isset($bindings[':from'])) {
            $where[] = 'COALESCE(events.end_date, events.start_date) >= :from';
        }
        if (isset($bindings[':to'])) {
            $where[] = 'events.start_date <= :to';
        }

        $sql = "SELECT events.id, events.name, events.description,
                       events.start_date AS date,
                       events.start_date, events.end_date, events.start_time, events.end_time,
                       events.venue, events.municipality, events.place_id,
                       places.name AS place_name, places.location AS place_location,
                       events.is_free, events.price_text, events.url, events.status,
                       events.source, events.series
                FROM events
                LEFT JOIN places ON events.place_id = places.id"
             . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
             . ' ORDER BY events.start_date, events.start_time IS NULL, events.start_time, events.id';

        $stmt = $db->prepare($sql);
        $stmt->execute($bindings);
        $events = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $response->getBody()->write(json_encode($events));
        return $response->withHeader('Content-Type', 'application/json');
    });
};
