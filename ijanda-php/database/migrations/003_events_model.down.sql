-- =============================================================================
-- Migración 003 (bajada): revierte 003_events_model.up.sql
-- =============================================================================
-- Quita las restricciones, los índices y las columnas nuevas de `events`, y
-- devuelve `start_date` a su nombre y definición originales (`date DATE NULL`).
--
-- ATENCIÓN:
--   - Se pierden los datos de las columnas nuevas (fechas de fin, horarios,
--     ubicación en texto, precios, enlaces, estado, fuente y serie). Haz antes
--     una copia:
--       mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda events > backup_events.sql
--   - Si se aplicaron migraciones posteriores sobre `events` (004 en adelante),
--     reviértelas antes que esta.
--   - GET /events debe volver a la versión anterior (consulta sobre `date`).
-- =============================================================================

ALTER TABLE events
    DROP CHECK chk_events_is_free,
    DROP CHECK chk_events_url,
    DROP CHECK chk_events_time_pair,
    DROP CHECK chk_events_date_range,
    DROP INDEX idx_events_series,
    DROP INDEX idx_events_start_date,
    DROP COLUMN series,
    DROP COLUMN source,
    DROP COLUMN status,
    DROP COLUMN url,
    DROP COLUMN price_text,
    DROP COLUMN is_free,
    DROP COLUMN municipality,
    DROP COLUMN venue,
    DROP COLUMN end_time,
    DROP COLUMN start_time,
    DROP COLUMN end_date,
    CHANGE COLUMN start_date `date` DATE NULL DEFAULT NULL;
