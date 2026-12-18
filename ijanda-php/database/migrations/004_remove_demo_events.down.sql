-- =============================================================================
-- Migración 004 (bajada): revierte 004_remove_demo_events.up.sql
-- =============================================================================
-- Vuelve a insertar los tres eventos de demostración con sus id y valores
-- originales (los que tenían tras la migración 003). Son datos ficticios: esta
-- bajada solo sirve para deshacer 004, no para publicarlos como eventos reales.
--
-- Requisitos:
--   - La tabla debe tener la estructura de 003 (start_date, ..., series).
--   - Los id 1, 2 y 3 deben estar libres. Si alguno está ocupado, el INSERT
--     falla por clave duplicada, la transacción no se confirma y no se
--     inserta ninguna fila.
--   - place_id 1, 2 y 4 deben existir en `places` (clave ajena).
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 004_remove_demo_events.down.sql
--
-- El AUTO_INCREMENT no cambia (los id se insertan de forma explícita).
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

INSERT INTO events (
    id, name, description, start_date, end_date, start_time, end_time,
    venue, municipality, place_id, is_free, price_text, url, status, source, series
) VALUES
    (1, 'Concierto de Verano', 'Música en directo junto al mar.', '2025-07-15',
     NULL, NULL, NULL, NULL, NULL, 2, NULL, NULL, NULL, 'scheduled', NULL, NULL),
    (2, 'Feria Gastronómica', 'Degustación de platos típicos de la región.', '2025-06-10',
     NULL, NULL, NULL, NULL, NULL, 4, NULL, NULL, NULL, 'scheduled', NULL, NULL),
    (3, 'Ruta Nocturna', 'Excursión nocturna por el sendero.', '2025-08-01',
     NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, 'scheduled', NULL, NULL);

COMMIT;
