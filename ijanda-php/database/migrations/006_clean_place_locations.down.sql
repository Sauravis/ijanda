-- =============================================================================
-- Migración 006 (bajada): revierte 006_clean_place_locations.up.sql
-- =============================================================================
-- Restaura el texto anterior de `location` en los lugares 12 y 22, solo si
-- siguen con el valor que dejó la subida (comparación binaria). Si alguien lo
-- ha cambiado después, no se toca. Ejecutarla dos veces no cambia nada.
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 006_clean_place_locations.down.sql
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

UPDATE places
SET location = 'Tarifa (próxima a La Janda, si decides ampliar)'
WHERE id = 12
  AND name COLLATE utf8mb4_bin = 'Iglesia de San Mateo'
  AND location COLLATE utf8mb4_bin = 'Tarifa';

UPDATE places
SET location = 'Chiclana de la Frontera (próximo a la comarca, puede incluirse si amplías)'
WHERE id = 22
  AND name COLLATE utf8mb4_bin = 'Camping La Rana Verde'
  AND location COLLATE utf8mb4_bin = 'Chiclana de la Frontera';

COMMIT;
