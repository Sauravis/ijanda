-- =============================================================================
-- Migración 005 (bajada): revierte 005_events_navidad_2026.up.sql
-- =============================================================================
-- Borra solo los 12 eventos que insertó la subida, y solo si siguen
-- exactamente como se insertaron: deben coincidir todas las columnas
-- (textos en binario, NULL con NULL), con place_id NULL y status 'scheduled'.
-- Si alguien ha editado uno de estos eventos después (por ejemplo, lo ha
-- marcado como cancelado o le ha corregido la hora), esa fila no se borra.
-- No toca ningún otro evento ni otra tabla.
--
-- La tabla temporal contiene los mismos datos que la subida (mismo bloque).
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 005_events_navidad_2026.down.sql
--
-- El AUTO_INCREMENT no se reinicia: los id usados no se reutilizan.
-- =============================================================================

SET NAMES utf8mb4;

DROP TEMPORARY TABLE IF EXISTS tmp_events_005;
CREATE TEMPORARY TABLE tmp_events_005 (
    name VARCHAR(100) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    start_time TIME NULL,
    end_time TIME NULL,
    venue VARCHAR(150) NULL,
    municipality VARCHAR(100) NULL,
    is_free TINYINT NULL,
    price_text VARCHAR(255) NULL,
    url VARCHAR(500) NULL,
    source VARCHAR(255) NULL,
    series VARCHAR(100) NULL
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

INSERT INTO tmp_events_005
    (name, description, start_date, end_date, start_time, end_time, venue, municipality, is_free, price_text, url, source, series)
VALUES
-- ---------------------------------------------------------------- Barbate ---
('Poblado Navideño',
 'Contará con castillos hinchables, talleres, nevada y K-pop.',
 '2026-12-18', '2026-12-20', '16:00:00', '21:00:00',
 'Plaza de la Inmaculada', 'Barbate', NULL, NULL,
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 NULL),
('La Casa de Papá Noel',
 NULL,
 '2026-12-19', '2026-12-20', '16:00:00', '21:00:00',
 'Salón de Usos Múltiples Jeny García', 'Barbate', NULL, NULL,
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 NULL),
('Recepción de Papá Noel',
 'Una oportunidad para que los más pequeños puedan saludarlo y compartir con él sus deseos navideños.',
 '2026-12-22', NULL, '18:00:00', NULL,
 'Hall del Ayuntamiento', 'Barbate', NULL, NULL,
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 NULL),
('Gran Gala de la Preúva',
 NULL,
 '2026-12-30', NULL, '21:00:00', NULL,
 'Plaza de la Inmaculada', 'Barbate', NULL, NULL,
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 NULL),
('Recepción de los Reyes Magos',
 NULL,
 '2027-01-03', NULL, '16:00:00', NULL,
 'Hall del Ayuntamiento', 'Barbate', NULL, NULL,
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 'https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion',
 NULL),
-- ------------------------------------------------------------------ Vejer ---
('Convivencia navideña con zambombas',
 NULL,
 '2026-12-19', NULL, '13:00:00', NULL,
 'Nave multiusos, núcleo rural de Cantarranas', 'Vejer de la Frontera', NULL, NULL,
 'https://turismovejer.es/events/convivencia-navidena-con-zambombas/',
 'https://turismovejer.es/events/convivencia-navidena-con-zambombas/',
 NULL),
('Degustación «Paella»',
 NULL,
 '2026-12-19', NULL, '14:30:00', NULL,
 'Centro Cultural Municipal «Antigua Iglesia del Rosario», c/ Rosario, 29', 'Vejer de la Frontera', NULL, NULL,
 'https://turismovejer.es/events/degustacion-paella-3/',
 'https://turismovejer.es/events/degustacion-paella-3/',
 NULL),
('Papá Noel en Vejer',
 'A continuación, jornada navideña en la Caseta Municipal. Organizado por Grupo Scout Edén 309.',
 '2026-12-19', NULL, '16:30:00', NULL,
 'Recorrido: Plazuela, c/ Juan Relinque, Avd. San Miguel, Noria, Caseta Municipal', 'Vejer de la Frontera', NULL, NULL,
 'https://turismovejer.es/events/papa-noel-en-vejer-2/',
 'https://turismovejer.es/events/papa-noel-en-vejer-2/',
 NULL),
('Zambomba flamenca «Consentío por Navidad»',
 NULL,
 '2026-12-19', NULL, '16:30:00', NULL,
 'Centro Cultural Municipal «Antigua Iglesia del Rosario», c/ Rosario, 29', 'Vejer de la Frontera', 1, 'Entrada libre',
 'https://turismovejer.es/events/zambomba-flamenca-consentio-por-navidad/',
 'https://turismovejer.es/events/zambomba-flamenca-consentio-por-navidad/',
 NULL),
('Buñuelada',
 'Organiza: Asociación Vecinos Santo Domingo de la Calzada.',
 '2026-12-19', NULL, '17:00:00', NULL,
 'Centro de barrio, núcleo rural de El Palmar', 'Vejer de la Frontera', NULL, NULL,
 'https://turismovejer.es/events/bunuelada-2/',
 'https://turismovejer.es/events/bunuelada-2/',
 NULL),
-- La ficha muestra la próxima edición (22/12); la del 29/12 consta en la agenda.
('Tertulia flamenca',
 NULL,
 '2026-12-22', NULL, '20:00:00', NULL,
 'Peña Cultural Flamenca, c/ Rosario, 29', 'Vejer de la Frontera', NULL, NULL,
 'https://turismovejer.es/events/tertulia-flamenca-2/',
 'https://turismovejer.es/events/tertulia-flamenca-2/',
 'tertulia-flamenca-vejer'),
('Tertulia flamenca',
 NULL,
 '2026-12-29', NULL, '20:00:00', NULL,
 'Peña Cultural Flamenca, c/ Rosario, 29', 'Vejer de la Frontera', NULL, NULL,
 'https://turismovejer.es/events/tertulia-flamenca-2/',
 'https://turismovejer.es/agenda/',
 'tertulia-flamenca-vejer');

START TRANSACTION;

DELETE e FROM events e
JOIN tmp_events_005 t
  ON  e.name COLLATE utf8mb4_bin = t.name COLLATE utf8mb4_bin
  AND e.description COLLATE utf8mb4_bin <=> t.description COLLATE utf8mb4_bin
  AND e.start_date = t.start_date
  AND e.end_date <=> t.end_date
  AND e.start_time <=> t.start_time
  AND e.end_time <=> t.end_time
  AND e.venue COLLATE utf8mb4_bin <=> t.venue COLLATE utf8mb4_bin
  AND e.municipality COLLATE utf8mb4_bin <=> t.municipality COLLATE utf8mb4_bin
  AND e.is_free <=> t.is_free
  AND e.price_text COLLATE utf8mb4_bin <=> t.price_text COLLATE utf8mb4_bin
  AND e.url COLLATE utf8mb4_bin <=> t.url COLLATE utf8mb4_bin
  AND e.source COLLATE utf8mb4_bin <=> t.source COLLATE utf8mb4_bin
  AND e.series COLLATE utf8mb4_bin <=> t.series COLLATE utf8mb4_bin
WHERE e.place_id IS NULL
  AND e.status = 'scheduled';

COMMIT;

DROP TEMPORARY TABLE IF EXISTS tmp_events_005;
