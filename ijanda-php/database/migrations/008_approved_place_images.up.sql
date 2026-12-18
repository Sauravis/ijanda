-- =============================================================================
-- Migración 008 · Imágenes de lugares aprobadas (fase 11C)
-- =============================================================================
--
-- Requiere: 007_withdraw_place_images.up.sql.
--
-- Alcance: solo la columna `image` de las 19 fichas que aún tenían imagen.
--   - 11 fichas pasan a una fotografía de Wikimedia Commons con autor y licencia
--     libre verificados (detalle y atribución en ijanda/assets/images/credits.json).
--   - 8 fichas quedan sin imagen (NULL): su imagen no tiene autor, licencia ni
--     origen demostrables y no hay todavía una sustituta aprobada. La app muestra
--     el fondo alternativo «Sin fotografía disponible».
-- Los archivos anteriores NO se borran ni se mueven: quedan en disco, fuera del
-- bundle (generateImageMap.js solo incluye imágenes aprobadas).
--
--   id  1 · Sendero Cala de Roche
--         Sendero de Roche Conil de la Frontera 2.jpg  →  commons-calas-de-roche-conil.jpg
--   id  2 · Sendero de la Torre del Tajo
--         Sendero Torre del Tajo Barbate 2.jpg  →  commons-parque-natural-la-brena-torre-del-tajo.jpg
--   id  3 · Ruta Tómbolo de Trafalgar
--         Tombolo de Trafalgar Zahora 2.jpg  →  commons-tombolo-de-trafalgar.jpg
--   id  4 · Ruta por las Marismas de Barbate
--         Sendero Marismas de Barbate 2.jpg  →  commons-marismas-del-barbate.jpg
--   id  5 · Playa de El Palmar
--         Playa el Palmar 1 Vejer.jpg  →  commons-playa-de-el-palmar-pasarela.jpg
--   id  6 · Playa de Los Caños de Meca
--         Playa Los Caños 2 Barbate.jpg  →  commons-playa-del-pirata-canos-de-meca.jpg
--   id  7 · Playa de Bolonia
--         Playa Bolonia 2 Tarifa.jpg  →  commons-duna-de-bolonia.jpg
--   id  8 · Playa del Carmen
--         Playa el Carmen 2 Barbate.jpg  →  NULL
--   id  9 · Castillo de Medina Sidonia
--         Castillo de Medina Sidonia.jpg  →  commons-castillo-de-medina-sidonia.jpg
--   id 10 · Acueducto romano de Santa Lucía
--         Acueducto Romano de Santa Lucia Vejer.jpg  →  NULL
--   id 11 · Torre del Tajo
--         Torre del Tajo Barbate.jpg  →  commons-torre-del-tajo-barbate.jpg
--   id 12 · Iglesia de San Mateo
--         Iglesia de San Mateo Tarifa.jpg  →  commons-iglesia-de-san-mateo-tarifa.jpg
--   id 15 · Degustación de dulces artesanos de Medina Sidonia
--         Degustación de dulces artesanos Medina Sidonia 2.jpg  →  NULL
--   id 19 · Fiesta de San Juan
--         San Juan.jpg  →  NULL
--   id 20 · Fiesta del Gazpacho
--         Fiesta del Gazpacho Benalup.jpg  →  NULL
--   id 21 · Hotel Boutique V
--         Hotel Boutique V Vejer de la frontera.jpg  →  NULL
--   id 22 · Camping La Rana Verde
--         Camping La Rana verde, Chiclana.jpg  →  NULL
--   id 23 · Alojamiento El Palomar de La Breña
--         El Palomar de la Breña Barbate.jpg  →  commons-palomar-de-la-brena.jpg
--   id 24 · Hotel Costa Luz
--         Hotel Costa Luz Conil de la frontera 2.jpg  →  NULL
--
-- Seguridad:
--   - Cada UPDATE exige que coincidan id, nombre y el valor anterior exacto de
--     `image` (comparación binaria). Si alguien lo ha cambiado, no se toca.
--   - Ejecutarla dos veces no cambia nada. Va dentro de una transacción.
--
-- Antes de ejecutarla:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda places > backup_places.sql
--
-- Ejecución: con el cliente en utf8mb4, p. ej.
--   mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 008_approved_place_images.up.sql
--
-- Reversión: 008_approved_place_images.down.sql restaura los valores anteriores.
-- =============================================================================

SET NAMES utf8mb4;

START TRANSACTION;

UPDATE places SET image = 'commons-calas-de-roche-conil.jpg'
WHERE id = 1
  AND name COLLATE utf8mb4_bin = 'Sendero Cala de Roche'
  AND image COLLATE utf8mb4_bin = 'Sendero de Roche Conil de la Frontera 2.jpg';

UPDATE places SET image = 'commons-parque-natural-la-brena-torre-del-tajo.jpg'
WHERE id = 2
  AND name COLLATE utf8mb4_bin = 'Sendero de la Torre del Tajo'
  AND image COLLATE utf8mb4_bin = 'Sendero Torre del Tajo Barbate 2.jpg';

UPDATE places SET image = 'commons-tombolo-de-trafalgar.jpg'
WHERE id = 3
  AND name COLLATE utf8mb4_bin = 'Ruta Tómbolo de Trafalgar'
  AND image COLLATE utf8mb4_bin = 'Tombolo de Trafalgar Zahora 2.jpg';

UPDATE places SET image = 'commons-marismas-del-barbate.jpg'
WHERE id = 4
  AND name COLLATE utf8mb4_bin = 'Ruta por las Marismas de Barbate'
  AND image COLLATE utf8mb4_bin = 'Sendero Marismas de Barbate 2.jpg';

UPDATE places SET image = 'commons-playa-de-el-palmar-pasarela.jpg'
WHERE id = 5
  AND name COLLATE utf8mb4_bin = 'Playa de El Palmar'
  AND image COLLATE utf8mb4_bin = 'Playa el Palmar 1 Vejer.jpg';

UPDATE places SET image = 'commons-playa-del-pirata-canos-de-meca.jpg'
WHERE id = 6
  AND name COLLATE utf8mb4_bin = 'Playa de Los Caños de Meca'
  AND image COLLATE utf8mb4_bin = 'Playa Los Caños 2 Barbate.jpg';

UPDATE places SET image = 'commons-duna-de-bolonia.jpg'
WHERE id = 7
  AND name COLLATE utf8mb4_bin = 'Playa de Bolonia'
  AND image COLLATE utf8mb4_bin = 'Playa Bolonia 2 Tarifa.jpg';

UPDATE places SET image = NULL
WHERE id = 8
  AND name COLLATE utf8mb4_bin = 'Playa del Carmen'
  AND image COLLATE utf8mb4_bin = 'Playa el Carmen 2 Barbate.jpg';

UPDATE places SET image = 'commons-castillo-de-medina-sidonia.jpg'
WHERE id = 9
  AND name COLLATE utf8mb4_bin = 'Castillo de Medina Sidonia'
  AND image COLLATE utf8mb4_bin = 'Castillo de Medina Sidonia.jpg';

UPDATE places SET image = NULL
WHERE id = 10
  AND name COLLATE utf8mb4_bin = 'Acueducto romano de Santa Lucía'
  AND image COLLATE utf8mb4_bin = 'Acueducto Romano de Santa Lucia Vejer.jpg';

UPDATE places SET image = 'commons-torre-del-tajo-barbate.jpg'
WHERE id = 11
  AND name COLLATE utf8mb4_bin = 'Torre del Tajo'
  AND image COLLATE utf8mb4_bin = 'Torre del Tajo Barbate.jpg';

UPDATE places SET image = 'commons-iglesia-de-san-mateo-tarifa.jpg'
WHERE id = 12
  AND name COLLATE utf8mb4_bin = 'Iglesia de San Mateo'
  AND image COLLATE utf8mb4_bin = 'Iglesia de San Mateo Tarifa.jpg';

UPDATE places SET image = NULL
WHERE id = 15
  AND name COLLATE utf8mb4_bin = 'Degustación de dulces artesanos de Medina Sidonia'
  AND image COLLATE utf8mb4_bin = 'Degustación de dulces artesanos Medina Sidonia 2.jpg';

UPDATE places SET image = NULL
WHERE id = 19
  AND name COLLATE utf8mb4_bin = 'Fiesta de San Juan'
  AND image COLLATE utf8mb4_bin = 'San Juan.jpg';

UPDATE places SET image = NULL
WHERE id = 20
  AND name COLLATE utf8mb4_bin = 'Fiesta del Gazpacho'
  AND image COLLATE utf8mb4_bin = 'Fiesta del Gazpacho Benalup.jpg';

UPDATE places SET image = NULL
WHERE id = 21
  AND name COLLATE utf8mb4_bin = 'Hotel Boutique V'
  AND image COLLATE utf8mb4_bin = 'Hotel Boutique V Vejer de la frontera.jpg';

UPDATE places SET image = NULL
WHERE id = 22
  AND name COLLATE utf8mb4_bin = 'Camping La Rana Verde'
  AND image COLLATE utf8mb4_bin = 'Camping La Rana verde, Chiclana.jpg';

UPDATE places SET image = 'commons-palomar-de-la-brena.jpg'
WHERE id = 23
  AND name COLLATE utf8mb4_bin = 'Alojamiento El Palomar de La Breña'
  AND image COLLATE utf8mb4_bin = 'El Palomar de la Breña Barbate.jpg';

UPDATE places SET image = NULL
WHERE id = 24
  AND name COLLATE utf8mb4_bin = 'Hotel Costa Luz'
  AND image COLLATE utf8mb4_bin = 'Hotel Costa Luz Conil de la frontera 2.jpg';

COMMIT;
