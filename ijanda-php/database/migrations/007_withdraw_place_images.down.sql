-- =============================================================================
-- Migración 007 (bajada): revierte 007_withdraw_place_images.up.sql
-- =============================================================================
-- Vuelve a asignar su imagen anterior a las fichas 13, 14, 16, 17 y 18, solo
-- si siguen sin imagen (image IS NULL) y con el mismo nombre. Si alguien les ha
-- puesto otra imagen después, no se toca. Ejecutarla dos veces no cambia nada.
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 007_withdraw_place_images.down.sql
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

UPDATE places SET image = 'Ruta del Atún, Zahara de los atunes.jpg'
WHERE id = 13
  AND name COLLATE utf8mb4_bin = 'Ruta del Atún Rojo de Almadraba'
  AND image IS NULL;

UPDATE places SET image = 'Feria del Retinto Zahara de los atunes.jpg'
WHERE id = 14
  AND name COLLATE utf8mb4_bin = 'Feria del Retinto'
  AND image IS NULL;

UPDATE places SET image = 'Visita a Bodegas Vejer de la frontera.jpg'
WHERE id = 16
  AND name COLLATE utf8mb4_bin = 'Visita a bodegas y queserías locales'
  AND image IS NULL;

UPDATE places SET image = 'Carnaval de Barbate 2.jpg'
WHERE id = 17
  AND name COLLATE utf8mb4_bin = 'Carnaval de Barbate'
  AND image IS NULL;

UPDATE places SET image = 'Feria Vejer de la frontera.jpg'
WHERE id = 18
  AND name COLLATE utf8mb4_bin = 'Feria de Vejer de la Frontera'
  AND image IS NULL;

COMMIT;
