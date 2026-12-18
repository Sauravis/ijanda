-- =============================================================================
-- Migración 001 (bajada): revierte 001_add_place_coordinates.up.sql
-- =============================================================================
-- Elimina las restricciones y las cuatro columnas geográficas de `places`,
-- dejando la tabla como estaba antes de la migración de subida.
--
-- ATENCIÓN: se pierden las coordenadas que se hayan guardado después de la
-- subida. Si ya hay datos en esas columnas, haz antes una copia:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda places > backup_places.sql
-- =============================================================================

ALTER TABLE places
    DROP CHECK chk_places_precision_required,
    DROP CHECK chk_places_coordinates_pair,
    DROP CHECK chk_places_longitude_range,
    DROP CHECK chk_places_latitude_range,
    DROP COLUMN geo_source,
    DROP COLUMN geo_precision,
    DROP COLUMN longitude,
    DROP COLUMN latitude;
