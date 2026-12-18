-- =============================================================================
-- Migración 008 (bajada): revierte 008_approved_place_images.up.sql
-- =============================================================================
-- Restaura el valor anterior de `image` en las 19 fichas, solo si siguen con el
-- valor que dejó la subida (la imagen aprobada o NULL). Si alguien lo ha
-- cambiado después, no se toca. Ejecutarla dos veces no cambia nada.
-- Tras revertir, vuelve a generar el mapa con una versión del manifiesto que
-- incluya esas imágenes; si no, la app mostrará el fondo alternativo.
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 008_approved_place_images.down.sql
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

UPDATE places SET image = 'Sendero de Roche Conil de la Frontera 2.jpg'
WHERE id = 1
  AND name COLLATE utf8mb4_bin = 'Sendero Cala de Roche'
  AND image COLLATE utf8mb4_bin = 'commons-calas-de-roche-conil.jpg';

UPDATE places SET image = 'Sendero Torre del Tajo Barbate 2.jpg'
WHERE id = 2
  AND name COLLATE utf8mb4_bin = 'Sendero de la Torre del Tajo'
  AND image COLLATE utf8mb4_bin = 'commons-parque-natural-la-brena-torre-del-tajo.jpg';

UPDATE places SET image = 'Tombolo de Trafalgar Zahora 2.jpg'
WHERE id = 3
  AND name COLLATE utf8mb4_bin = 'Ruta Tómbolo de Trafalgar'
  AND image COLLATE utf8mb4_bin = 'commons-tombolo-de-trafalgar.jpg';

UPDATE places SET image = 'Sendero Marismas de Barbate 2.jpg'
WHERE id = 4
  AND name COLLATE utf8mb4_bin = 'Ruta por las Marismas de Barbate'
  AND image COLLATE utf8mb4_bin = 'commons-marismas-del-barbate.jpg';

UPDATE places SET image = 'Playa el Palmar 1 Vejer.jpg'
WHERE id = 5
  AND name COLLATE utf8mb4_bin = 'Playa de El Palmar'
  AND image COLLATE utf8mb4_bin = 'commons-playa-de-el-palmar-pasarela.jpg';

UPDATE places SET image = 'Playa Los Caños 2 Barbate.jpg'
WHERE id = 6
  AND name COLLATE utf8mb4_bin = 'Playa de Los Caños de Meca'
  AND image COLLATE utf8mb4_bin = 'commons-playa-del-pirata-canos-de-meca.jpg';

UPDATE places SET image = 'Playa Bolonia 2 Tarifa.jpg'
WHERE id = 7
  AND name COLLATE utf8mb4_bin = 'Playa de Bolonia'
  AND image COLLATE utf8mb4_bin = 'commons-duna-de-bolonia.jpg';

UPDATE places SET image = 'Playa el Carmen 2 Barbate.jpg'
WHERE id = 8
  AND name COLLATE utf8mb4_bin = 'Playa del Carmen'
  AND image IS NULL;

UPDATE places SET image = 'Castillo de Medina Sidonia.jpg'
WHERE id = 9
  AND name COLLATE utf8mb4_bin = 'Castillo de Medina Sidonia'
  AND image COLLATE utf8mb4_bin = 'commons-castillo-de-medina-sidonia.jpg';

UPDATE places SET image = 'Acueducto Romano de Santa Lucia Vejer.jpg'
WHERE id = 10
  AND name COLLATE utf8mb4_bin = 'Acueducto romano de Santa Lucía'
  AND image IS NULL;

UPDATE places SET image = 'Torre del Tajo Barbate.jpg'
WHERE id = 11
  AND name COLLATE utf8mb4_bin = 'Torre del Tajo'
  AND image COLLATE utf8mb4_bin = 'commons-torre-del-tajo-barbate.jpg';

UPDATE places SET image = 'Iglesia de San Mateo Tarifa.jpg'
WHERE id = 12
  AND name COLLATE utf8mb4_bin = 'Iglesia de San Mateo'
  AND image COLLATE utf8mb4_bin = 'commons-iglesia-de-san-mateo-tarifa.jpg';

UPDATE places SET image = 'Degustación de dulces artesanos Medina Sidonia 2.jpg'
WHERE id = 15
  AND name COLLATE utf8mb4_bin = 'Degustación de dulces artesanos de Medina Sidonia'
  AND image IS NULL;

UPDATE places SET image = 'San Juan.jpg'
WHERE id = 19
  AND name COLLATE utf8mb4_bin = 'Fiesta de San Juan'
  AND image IS NULL;

UPDATE places SET image = 'Fiesta del Gazpacho Benalup.jpg'
WHERE id = 20
  AND name COLLATE utf8mb4_bin = 'Fiesta del Gazpacho'
  AND image IS NULL;

UPDATE places SET image = 'Hotel Boutique V Vejer de la frontera.jpg'
WHERE id = 21
  AND name COLLATE utf8mb4_bin = 'Hotel Boutique V'
  AND image IS NULL;

UPDATE places SET image = 'Camping La Rana verde, Chiclana.jpg'
WHERE id = 22
  AND name COLLATE utf8mb4_bin = 'Camping La Rana Verde'
  AND image IS NULL;

UPDATE places SET image = 'El Palomar de la Breña Barbate.jpg'
WHERE id = 23
  AND name COLLATE utf8mb4_bin = 'Alojamiento El Palomar de La Breña'
  AND image COLLATE utf8mb4_bin = 'commons-palomar-de-la-brena.jpg';

UPDATE places SET image = 'Hotel Costa Luz Conil de la frontera 2.jpg'
WHERE id = 24
  AND name COLLATE utf8mb4_bin = 'Hotel Costa Luz'
  AND image IS NULL;

COMMIT;
