-- =============================================================================
-- Migración 006 · Limpieza de notas internas en `places.location` (fase 11B)
-- =============================================================================
--
-- Alcance: dos lugares tenían en `location` una nota de trabajo que la app
-- mostraba tal cual en las tarjetas y en la ficha. Se deja solo el municipio
-- que ya figuraba en el propio texto; no se cambia ningún municipio ni se
-- decide aquí si estos lugares forman parte de La Janda.
--   id 12 · Iglesia de San Mateo
--        'Tarifa (próxima a La Janda, si decides ampliar)'  →  'Tarifa'
--   id 22 · Camping La Rana Verde
--        'Chiclana de la Frontera (próximo a la comarca, puede incluirse si amplías)'
--                                                           →  'Chiclana de la Frontera'
-- No toca ninguna otra columna, fila ni tabla.
--
-- Seguridad:
--   - Cada UPDATE exige que coincidan id, nombre y el texto anterior exacto
--     (comparación binaria). Si alguien ya ha cambiado ese texto, no se toca.
--   - Ejecutarla dos veces no cambia nada.
--   - Va dentro de una transacción.
--
-- Antes de ejecutarla:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda places > backup_places.sql
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 006_clean_place_locations.up.sql
--
-- Reversión: 006_clean_place_locations.down.sql restaura los textos anteriores.
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

UPDATE places
SET location = 'Tarifa'
WHERE id = 12
  AND name COLLATE utf8mb4_bin = 'Iglesia de San Mateo'
  AND location COLLATE utf8mb4_bin = 'Tarifa (próxima a La Janda, si decides ampliar)';

UPDATE places
SET location = 'Chiclana de la Frontera'
WHERE id = 22
  AND name COLLATE utf8mb4_bin = 'Camping La Rana Verde'
  AND location COLLATE utf8mb4_bin = 'Chiclana de la Frontera (próximo a la comarca, puede incluirse si amplías)';

COMMIT;
