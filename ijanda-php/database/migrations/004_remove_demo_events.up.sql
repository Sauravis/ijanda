-- =============================================================================
-- Migración 004 · Retirada de los eventos de demostración (fase 10B)
-- =============================================================================
--
-- Requiere: 003_events_model.up.sql (columnas start_date, end_date, ..., series).
--
-- Alcance: borra solo los tres eventos ficticios que venían con el esquema
-- inicial. No eran eventos reales: nombres genéricos, fechas de 2025 sin fuente
-- y lugares asignados sin relación con el contenido.
--   id 1 · Concierto de Verano   · 2025-07-15 · place_id 2
--   id 2 · Feria Gastronómica    · 2025-06-10 · place_id 4
--   id 3 · Ruta Nocturna         · 2025-08-01 · place_id 1
-- No toca ninguna otra fila ni otra tabla. Ninguna tabla tiene claves ajenas
-- hacia `events`, así que el borrado no arrastra nada.
--
-- Seguridad:
--   - Cada DELETE exige que coincidan id, nombre, descripción, fecha, lugar y
--     que las columnas añadidas en 003 sigan vacías (status 'scheduled').
--     Los textos se comparan en binario (utf8mb4_bin): tildes y mayúsculas
--     cuentan. Si alguien ha editado uno de estos registros, no se borra.
--   - Ejecutarla dos veces no cambia nada.
--   - Va dentro de una transacción.
--   - El AUTO_INCREMENT no se reinicia: los eventos nuevos no reutilizarán
--     los id 1, 2 y 3.
--
-- Antes de ejecutarla:
--   1. Copia de seguridad:
--        mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda events > backup_events.sql
--   2. Comprobación: esta consulta debe devolver 3 (las tres filas exactas).
--        SELECT COUNT(*) FROM events
--        WHERE (id = 1 AND name COLLATE utf8mb4_bin = 'Concierto de Verano'
--                      AND start_date = '2025-07-15' AND place_id = 2)
--           OR (id = 2 AND name COLLATE utf8mb4_bin = 'Feria Gastronómica'
--                      AND start_date = '2025-06-10' AND place_id = 4)
--           OR (id = 3 AND name COLLATE utf8mb4_bin = 'Ruta Nocturna'
--                      AND start_date = '2025-08-01' AND place_id = 1);
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 004_remove_demo_events.up.sql
--
-- Reversión: 004_remove_demo_events.down.sql vuelve a insertar las tres filas
-- con sus valores originales.
--
-- Después de aplicarla, GET /events devuelve [] hasta que se incorporen eventos
-- reales con fuente verificable; la app muestra «Todavía no hay eventos
-- publicados».
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

DELETE FROM events
WHERE id = 1
  AND name COLLATE utf8mb4_bin = 'Concierto de Verano'
  AND description COLLATE utf8mb4_bin = 'Música en directo junto al mar.'
  AND start_date = '2025-07-15'
  AND place_id = 2
  AND end_date IS NULL AND start_time IS NULL AND end_time IS NULL
  AND venue IS NULL AND municipality IS NULL
  AND is_free IS NULL AND price_text IS NULL AND url IS NULL
  AND status = 'scheduled' AND source IS NULL AND series IS NULL;

DELETE FROM events
WHERE id = 2
  AND name COLLATE utf8mb4_bin = 'Feria Gastronómica'
  AND description COLLATE utf8mb4_bin = 'Degustación de platos típicos de la región.'
  AND start_date = '2025-06-10'
  AND place_id = 4
  AND end_date IS NULL AND start_time IS NULL AND end_time IS NULL
  AND venue IS NULL AND municipality IS NULL
  AND is_free IS NULL AND price_text IS NULL AND url IS NULL
  AND status = 'scheduled' AND source IS NULL AND series IS NULL;

DELETE FROM events
WHERE id = 3
  AND name COLLATE utf8mb4_bin = 'Ruta Nocturna'
  AND description COLLATE utf8mb4_bin = 'Excursión nocturna por el sendero.'
  AND start_date = '2025-08-01'
  AND place_id = 1
  AND end_date IS NULL AND start_time IS NULL AND end_time IS NULL
  AND venue IS NULL AND municipality IS NULL
  AND is_free IS NULL AND price_text IS NULL AND url IS NULL
  AND status = 'scheduled' AND source IS NULL AND series IS NULL;

COMMIT;
