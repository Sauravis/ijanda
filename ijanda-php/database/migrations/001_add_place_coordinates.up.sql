-- =============================================================================
-- Migración 001 (subida): columnas geográficas en `places`
-- =============================================================================
-- Añade cuatro columnas OPCIONALES para el futuro mapa. No modifica ni borra
-- ningún dato existente: todos los lugares quedan con las columnas a NULL.
--
--   latitude       Latitud en grados decimales (WGS84). 6 decimales ≈ 0,1 m.
--   longitude      Longitud en grados decimales (WGS84).
--   geo_precision  'exact'       → punto verificado del lugar.
--                  'approximate' → solo la localidad o una zona.
--   geo_source     Fuente de las coordenadas.
--
-- Restricciones (MySQL 8.0.16+ las aplica):
--   - latitud entre -90 y 90; longitud entre -180 y 180;
--   - latitud y longitud van siempre juntas (las dos NULL o las dos con valor);
--   - si hay coordenadas, debe indicarse la precisión.
--
-- IMPORTANTE: en MySQL, ALTER TABLE confirma la transacción de forma implícita
-- y no puede deshacerse con ROLLBACK. Antes de ejecutarla, haz una copia:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda places > backup_places.sql
-- Para revertirla, usa 001_add_place_coordinates.down.sql.
-- =============================================================================

ALTER TABLE places
    ADD COLUMN latitude      DECIMAL(9,6) NULL DEFAULT NULL AFTER location,
    ADD COLUMN longitude     DECIMAL(9,6) NULL DEFAULT NULL AFTER latitude,
    ADD COLUMN geo_precision ENUM('exact', 'approximate') NULL DEFAULT NULL AFTER longitude,
    ADD COLUMN geo_source    VARCHAR(255) NULL DEFAULT NULL AFTER geo_precision,
    ADD CONSTRAINT chk_places_latitude_range  CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    ADD CONSTRAINT chk_places_longitude_range CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
    ADD CONSTRAINT chk_places_coordinates_pair CHECK ((latitude IS NULL) = (longitude IS NULL)),
    ADD CONSTRAINT chk_places_precision_required CHECK (latitude IS NULL OR geo_precision IS NOT NULL);
