-- =============================================================================
-- Migración 005 · Eventos reales de Navidad 2026-2027 (fase 10D)
-- =============================================================================
--
-- Requiere: 003_events_model.up.sql (modelo de eventos) y, normalmente, 004.
--
-- Alcance: inserta 12 eventos reales de Barbate y Vejer de la Frontera, del
-- 18 de diciembre de 2026 al 3 de enero de 2027. Cada fila lleva en `source`
-- la página oficial concreta donde se comprobaron los datos (18/12/2026):
--   - Ayuntamiento de Barbate, programación de Navidad 2026-2027:
--     https://www.barbate.es/noticias/2880-barbate-se-prepara-para-vivir-una-navidad-llena-de-magia-tradicion-e-ilusion
--   - Oficina Municipal de Turismo de Vejer: fichas de cada evento en
--     https://turismovejer.es/events/... y la agenda https://turismovejer.es/agenda/
--
-- Criterios de los datos:
--   - Solo lo que publica la fuente. Lo que no consta queda en NULL: precio,
--     gratuidad, hora de fin, descripción, organizador.
--   - Las descripciones son frases de la propia fuente, sin redactar.
--   - Sin coordenadas ni place_id: la ubicación va en `venue` y `municipality`.
--   - Papá Noel en Vejer va sin precio: las fuentes publicadas no coinciden
--     sobre a qué parte de la actividad se aplica el importe.
--   - Las dos tertulias flamencas son ediciones distintas: una fila por fecha,
--     unidas por `series`.
--   - Excluidos: la Zambomba vejeriega (18/12), marcada «APLAZADA» en su ficha
--     oficial y sin nueva fecha; y el Belén Viviente de Barbate (20/12), cuya
--     hora de fin difiere entre fuentes oficiales (20.00 / 21.00 h).
--
-- Seguridad:
--   - Idempotente: una fila solo se inserta si no existe ya otra con el mismo
--     nombre, fecha de inicio y fuente (comparación binaria). Ejecutarla dos
--     veces no duplica nada, y no modifica filas existentes.
--   - Usa una tabla TEMPORARY (no provoca COMMIT implícito) y va dentro de
--     una transacción: o entran todas las filas que faltan, o ninguna.
--   - No toca ninguna otra tabla ni ningún otro evento.
--
-- Antes de ejecutarla:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda events > backup_events.sql
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 005_events_navidad_2026.up.sql
--
-- Reversión: 005_events_navidad_2026.down.sql borra solo estas filas, y solo
-- si no se han modificado después.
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

INSERT INTO events
    (name, description, start_date, end_date, start_time, end_time, venue, municipality,
     place_id, is_free, price_text, url, status, source, series)
SELECT t.name, t.description, t.start_date, t.end_date, t.start_time, t.end_time, t.venue, t.municipality,
       NULL, t.is_free, t.price_text, t.url, 'scheduled', t.source, t.series
FROM tmp_events_005 t
WHERE NOT EXISTS (
    SELECT 1 FROM events e
    WHERE e.name COLLATE utf8mb4_bin = t.name COLLATE utf8mb4_bin
      AND e.start_date = t.start_date
      AND e.source COLLATE utf8mb4_bin = t.source COLLATE utf8mb4_bin
)
ORDER BY t.start_date, t.start_time, t.name;

COMMIT;

DROP TEMPORARY TABLE IF EXISTS tmp_events_005;
