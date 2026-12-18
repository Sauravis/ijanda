-- =============================================================================
-- Migración 007 · Retirada de cinco imágenes de lugares (fase 11C)
-- =============================================================================
--
-- Alcance: deja `image = NULL` en cinco fichas cuya imagen no debe mostrarse.
-- Sin imagen, la app muestra el fondo alternativo de la marca («Sin fotografía
-- disponible»). Los archivos NO se borran ni se mueven.
--   id 13 · Ruta del Atún Rojo de Almadraba   'Ruta del Atún, Zahara de los atunes.jpg'
--           Montaje comercial (Canva) con la marca de una empresa de catering.
--   id 14 · Feria del Retinto                 'Feria del Retinto Zahara de los atunes.jpg'
--           Ilustración sin origen conocido (vaca vestida de cocinero).
--   id 16 · Visita a bodegas y queserías locales  'Visita a Bodegas Vejer de la frontera.jpg'
--           Foto de un negocio concreto con derechos de autor de un tercero en
--           sus metadatos.
--   id 17 · Carnaval de Barbate               'Carnaval de Barbate 2.jpg'
--           Cartel de la edición de 2025, con fechas ya pasadas.
--   id 18 · Feria de Vejer de la Frontera     'Feria Vejer de la frontera.jpg'
--           Foto con marca de agua o logotipo de terceros.
-- No toca ninguna otra columna, fila ni tabla. Detalle en
-- ijanda/assets/images/credits.json.
--
-- Seguridad:
--   - Cada UPDATE exige que coincidan id, nombre y el valor anterior exacto de
--     `image` (comparación binaria). Si alguien ya lo ha cambiado, no se toca.
--   - Ejecutarla dos veces no cambia nada.
--   - Va dentro de una transacción.
--
-- Antes de ejecutarla:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda places > backup_places.sql
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 007_withdraw_place_images.up.sql
--
-- Reversión: 007_withdraw_place_images.down.sql vuelve a asignar las imágenes.
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

UPDATE places SET image = NULL
WHERE id = 13
  AND name COLLATE utf8mb4_bin = 'Ruta del Atún Rojo de Almadraba'
  AND image COLLATE utf8mb4_bin = 'Ruta del Atún, Zahara de los atunes.jpg';

UPDATE places SET image = NULL
WHERE id = 14
  AND name COLLATE utf8mb4_bin = 'Feria del Retinto'
  AND image COLLATE utf8mb4_bin = 'Feria del Retinto Zahara de los atunes.jpg';

UPDATE places SET image = NULL
WHERE id = 16
  AND name COLLATE utf8mb4_bin = 'Visita a bodegas y queserías locales'
  AND image COLLATE utf8mb4_bin = 'Visita a Bodegas Vejer de la frontera.jpg';

UPDATE places SET image = NULL
WHERE id = 17
  AND name COLLATE utf8mb4_bin = 'Carnaval de Barbate'
  AND image COLLATE utf8mb4_bin = 'Carnaval de Barbate 2.jpg';

UPDATE places SET image = NULL
WHERE id = 18
  AND name COLLATE utf8mb4_bin = 'Feria de Vejer de la Frontera'
  AND image COLLATE utf8mb4_bin = 'Feria Vejer de la frontera.jpg';

COMMIT;
