-- Create database
CREATE DATABASE IF NOT EXISTS ijanda CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE ijanda;

-- Table users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table categories
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL
);

-- Table places
-- latitude/longitude/geo_precision/geo_source: opcionales, para el mapa
-- (ver database/migrations/001_add_place_coordinates.up.sql).
CREATE TABLE places (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    latitude DECIMAL(9,6) NULL DEFAULT NULL,
    longitude DECIMAL(9,6) NULL DEFAULT NULL,
    geo_precision ENUM('exact', 'approximate') NULL DEFAULT NULL,
    geo_source VARCHAR(255) NULL DEFAULT NULL,
    image LONGTEXT,
    category_id INT,
    FOREIGN KEY (category_id) REFERENCES categories (id),
    CONSTRAINT chk_places_latitude_range CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_places_longitude_range CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
    CONSTRAINT chk_places_coordinates_pair CHECK ((latitude IS NULL) = (longitude IS NULL)),
    CONSTRAINT chk_places_precision_required CHECK (latitude IS NULL OR geo_precision IS NOT NULL)
);

-- Table favorites
-- Un lugar solo puede estar una vez en los favoritos de cada usuario
-- (ver database/migrations/009_auth_sessions_security.up.sql).
CREATE TABLE favorites (
    favorite_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    place_id INT NOT NULL,
    UNIQUE KEY uq_favorites_user_place (user_id, place_id),
    KEY user_id (user_id),
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (place_id) REFERENCES places (id)
);

-- Table user_sessions
-- Sesiones iniciadas (login con token). Solo se guarda el SHA-256 del token.
-- Fechas en UTC. Ver database/migrations/009_auth_sessions_security.up.sql.
CREATE TABLE user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    created_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    last_used_at DATETIME NULL,
    revoked_at DATETIME NULL,
    UNIQUE KEY uq_user_sessions_token (token_hash),
    KEY idx_user_sessions_user (user_id),
    KEY idx_user_sessions_expires (expires_at),
    CONSTRAINT fk_user_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Table auth_attempts
-- Intentos de login y registros recientes para limitar el abuso. Guarda el
-- SHA-256 del correo o de la IP, no el dato en claro. Fechas en UTC.
CREATE TABLE auth_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(20) NOT NULL,
    subject_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    attempted_at DATETIME NOT NULL,
    KEY idx_auth_attempts_lookup (action, subject_hash, attempted_at),
    KEY idx_auth_attempts_time (attempted_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Table events
-- Modelo de agenda (ver database/migrations/003_events_model.up.sql).
-- end_date NULL = evento de un día; ubicación (venue, municipality, place_id),
-- horarios, precio, enlace, fuente y serie son opcionales.
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NULL DEFAULT NULL,
    start_time TIME NULL DEFAULT NULL,
    end_time TIME NULL DEFAULT NULL,
    venue VARCHAR(150) NULL DEFAULT NULL,
    municipality VARCHAR(100) NULL DEFAULT NULL,
    place_id INT,
    is_free TINYINT NULL DEFAULT NULL,
    price_text VARCHAR(255) NULL DEFAULT NULL,
    url VARCHAR(500) NULL DEFAULT NULL,
    status ENUM('scheduled', 'cancelled', 'postponed') NOT NULL DEFAULT 'scheduled',
    source VARCHAR(255) NULL DEFAULT NULL,
    series VARCHAR(100) NULL DEFAULT NULL,
    FOREIGN KEY (place_id) REFERENCES places (id),
    INDEX idx_events_start_date (start_date),
    INDEX idx_events_series (series),
    CONSTRAINT chk_events_date_range CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT chk_events_time_pair CHECK (end_time IS NULL OR start_time IS NOT NULL),
    CONSTRAINT chk_events_url CHECK (url IS NULL OR url LIKE 'https://%'),
    CONSTRAINT chk_events_is_free CHECK (is_free IS NULL OR is_free IN (0, 1))
);

-- Insertar usuarios de prueba
INSERT INTO
    users (username, password, email)
VALUES (
        'Jose Diego',
        '$2y$12$B4KAfaElDi6m9Rik35OVIOnOjinerAXpdQ4.pP4ChAMCsKQU3k9iW',
        'josediego@example.com'
    ),
    (
        'testing',
        '$2y$12$B4KAfaElDi6m9Rik35OVIOnOjinerAXpdQ4.pP4ChAMCsKQU3k9iW',
        'testing@example.com'
    );

-- Insertar categorías
INSERT INTO
    categories (name)
VALUES ('Senderos'),
    ('Playas'),
    ('Monumentos'),
    ('Gastronomía'),
    ('Fiestas'),
    ('Alojamiento');

-- Insertar lugares
INSERT INTO
    places (
        name,
        description,
        location,
        image,
        category_id
    )
VALUES (
        'Sendero Cala de Roche',
        'Travesía que inicia en el Faro de Roche, pasando por acantilados y calas escondidas, ofreciendo vistas del puerto pesquero de Conil y la Cala del Aceite.',
        'Conil de la Frontera',
        'commons-calas-de-roche-conil.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        1
    ),
    (
        'Sendero de la Torre del Tajo',
        'Ruta circular que atraviesa un frondoso pinar sobre los acantilados de Barbate hasta llegar a la Torre del Tajo, una torre vigía del siglo XVI con impresionantes vistas del océano Atlántico. Ideal para los amantes de la naturaleza y la historia, con miradores, vegetación autóctona y paneles informativos.',
        'Parque Natural de la Breña y Marismas del Barbate (Barbate, Cádiz)',
        'commons-parque-natural-la-brena-torre-del-tajo.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        1
    ),
    (
        'Ruta Tómbolo de Trafalgar',
        'Una ruta sencilla y muy pintoresca que bordea la costa desde la tranquila playa de Zahora hasta el histórico Tómbolo de Trafalgar, donde se encuentra el Faro de Trafalgar. El sendero combina tramos de arena y pasarelas de madera, con espectaculares vistas del mar y ocasional avistamiento de aves marinas.',
        'Zahora (Barbate), Cádiz',
        'commons-tombolo-de-trafalgar.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        1
    ),
    (
        'Ruta por las Marismas de Barbate',
        'Sendero semicircular de aproximadamente 11 km que atraviesa las marismas de Barbate, un área crucial para la migración de aves, ofreciendo una experiencia única de biodiversidad.',
        'Parque Natural de La Breña y Marismas del Barbate',
        'commons-marismas-del-barbate.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        1
    ),
    (
        'Playa de El Palmar',
        'Extensa playa de arena fina y dorada, muy apreciada por surfistas y amantes de la naturaleza. Ofrece puestas de sol espectaculares y un ambiente relajado, ideal para caminatas junto al mar.',
        'Vejer de la Frontera',
        'commons-playa-de-el-palmar-pasarela.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        2
    ),
    (
        'Playa de Los Caños de Meca',
        'Famosa por sus acantilados, aguas cristalinas y ambiente bohemio. Punto de encuentro de senderistas y bañistas, conecta con rutas hacia el Faro de Trafalgar y el Parque Natural de La Breña.',
        'Barbate',
        'commons-playa-del-pirata-canos-de-meca.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        2
    ),
    (
        'Playa de Bolonia',
        'Playa salvaje y extensa con vistas a África, famosa por su duna móvil y las ruinas romanas de Baelo Claudia. Espacio natural de gran valor paisajístico, ideal para quienes buscan historia, naturaleza y tranquilidad en un solo lugar.',
        'Tarifa',
        'commons-duna-de-bolonia.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        2
    ),
    (
        'Playa del Carmen',
        'Playa urbana situada en pleno núcleo de Barbate, con fácil acceso y todos los servicios. Ideal para familias, combina el encanto de un paseo marítimo activo con la cercanía al Parque Natural de La Breña.',
        'Barbate',
        NULL, -- sin imagen aprobada (migración 008)
        2
    ),
    (
        'Castillo de Medina Sidonia',
        'Restos del castillo medieval sobre el cerro más alto de la ciudad, con vistas impresionantes y una gran carga histórica.',
        'Medina Sidonia',
        'commons-castillo-de-medina-sidonia.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        3
    ),
    (
        'Acueducto romano de Santa Lucía',
        'Antiguo acueducto romano que abastecía agua a la zona. Todavía se conservan varios tramos en buen estado.',
        'Vejer de la Frontera',
        NULL, -- sin imagen aprobada (migración 008)
        3
    ),
    (
        'Torre del Tajo',
        'Torre vigía del siglo XVI con vistas espectaculares a los acantilados y al océano Atlántico.',
        'Parque Natural de La Breña, Barbate',
        'commons-torre-del-tajo-barbate.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        3
    ),
    (
        'Iglesia de San Mateo',
        'Templo gótico renacentista del siglo XVI, una joya del patrimonio religioso andaluz.',
        'Tarifa',
        'commons-iglesia-de-san-mateo-tarifa.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        3
    ),
    (
        'Ruta del Atún Rojo de Almadraba',
        'Actividades y degustaciones centradas en el atún rojo capturado con el tradicional arte de la almadraba. Incluye show-cookings, tapas innovadoras y visitas guiadas a almadrabas.',
        'Barbate, Zahara de los Atunes, Conil',
        NULL, -- imagen retirada (migración 007)
        4
    ),
    (
        'Feria del Retinto',
        'Evento dedicado a la carne de vaca retinta, autóctona de la zona. Se pueden degustar distintos platos en bares y restaurantes.',
        'Zahara de los Atunes',
        NULL, -- imagen retirada (migración 007)
        4
    ),
    (
        'Degustación de dulces artesanos de Medina Sidonia',
        'Visita a obradores tradicionales para probar amarguillos, tortas pardas y alfajores, elaborados con recetas centenarias.',
        'Medina Sidonia',
        NULL, -- sin imagen aprobada (migración 008)
        4
    ),
    (
        'Visita a bodegas y queserías locales',
        'Catas de vinos y quesos gaditanos, con opción de comprar productos directamente de los productores.',
        'Entre Vejer, La Muela y Alcalá de los Gazules',
        NULL, -- imagen retirada (migración 007)
        4
    ),
    (
        'Carnaval de Barbate',
        'Uno de los carnavales más divertidos de la comarca, con pasacalles, chirigotas, concursos de disfraces y actividades para niños.',
        'Barbate',
        NULL, -- imagen retirada (migración 007)
        5
    ),
    (
        'Feria de Vejer de la Frontera',
        'Feria local con casetas, actuaciones flamencas, caballos y atracciones. Uno de los eventos más esperados por los vecinos.',
        'Vejer de la Frontera',
        NULL, -- imagen retirada (migración 007)
        5
    ),
    (
        'Fiesta de San Juan',
        'Noche mágica con hogueras en la playa, música y quema de los “Juanillos”. Una de las fiestas más esperadas del verano.',
        'Barbate',
        NULL, -- sin imagen aprobada (migración 008)
        5
    ),
    (
        'Fiesta del Gazpacho',
        'Fiesta gastronómica que celebra uno de los platos típicos de la zona. Degustación gratuita de gazpacho, música y eventos populares.',
        'Benalup-Casas Viejas',
        NULL, -- sin imagen aprobada (migración 008)
        5
    ),
    (
        'Hotel Boutique V',
        'Situado en el casco antiguo, con vistas espectaculares, decoración tradicional andaluza y servicios de lujo.',
        'Vejer de la Frontera',
        NULL, -- sin imagen aprobada (migración 008)
        6
    ),
    (
        'Camping La Rana Verde',
        'Alojamiento familiar con bungalows, piscina y actividades al aire libre, cerca de la playa de La Barrosa.',
        'Chiclana de la Frontera',
        NULL, -- sin imagen aprobada (migración 008)
        6
    ),
    (
        'Alojamiento El Palomar de La Breña',
        'Antigua hacienda andaluza rehabilitada, situada entre pinares, perfecta para el turismo rural.',
        'Barbate (San Ambrosio)',
        'commons-palomar-de-la-brena.jpg', -- Wikimedia Commons (ver assets/images/credits.json)
        6
    ),
    (
        'Hotel Costa Luz',
        'Alojamiento económico a pocos metros de la playa, perfecto para escapadas de fin de semana.',
        'Conil de la frontera',
        NULL, -- sin imagen aprobada (migración 008)
        6
    );

-- Insertar favoritos
INSERT INTO
    favorites (user_id, place_id)
VALUES (1, 1), -- Jose Diego: Sendero Cala de Roche
    (1, 2), -- Jose Diego: Sendero de la Torre del Tajo
    (2, 3), -- testing: Ruta Tómbolo de Trafalgar
    (2, 4);
-- testing: Ruta por las Marismas de Barbate

-- La tabla events empieza vacía: los eventos reales se incorporan mediante
-- migraciones, con fuente verificable (ver migrations/README.md).
