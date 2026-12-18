-- =============================================================================
-- Migración 002 · Coordenadas verificadas de seis lugares (fase 9B)
-- =============================================================================
--
-- Requiere: 001_add_place_coordinates.up.sql (columnas latitude, longitude,
-- geo_precision y geo_source en la tabla places).
--
-- Alcance: solo los lugares con id 5, 6, 8, 9, 10 y 11. No modifica nombres,
-- descripciones, ubicaciones ni ninguna otra columna.
--
-- Seguridad:
--   - Cada UPDATE solo se aplica si latitude IS NULL, para no sobrescribir
--     coordenadas existentes. Ejecutarla dos veces no cambia nada.
--   - Cada UPDATE comprueba también el nombre del lugar, para no escribir
--     coordenadas en un registro distinto si los id no coinciden en otra base
--     de datos.
--   - Va dentro de una transacción: o se aplican todas o ninguna.
--
-- Precisión:
--   - exact: el punto está sobre el propio monumento (castillo, acueducto,
--     torre) y coincide con Wikidata a menos de 15 m.
--   - approximate: las playas son zonas de 2 a 5 km. El punto es el centro
--     geométrico de la playa en OpenStreetMap y cae sobre la arena, pero no
--     representa un acceso concreto.
--
-- Datos geográficos: © OpenStreetMap contributors.
-- Licencia: Open Database License (ODbL) 1.0 — https://www.openstreetmap.org/copyright
-- Cualquier mapa o pantalla que muestre estos datos debe incluir la atribución
-- «© OpenStreetMap contributors».
--
-- Vuelta atrás (solo si hiciera falta y tras revisarlo):
--   UPDATE places
--      SET latitude = NULL, longitude = NULL, geo_precision = NULL, geo_source = NULL
--    WHERE id IN (5, 6, 8, 9, 10, 11);
-- =============================================================================

START TRANSACTION;

-- 5 · Playa de El Palmar (Vejer de la Frontera)
-- © OpenStreetMap contributors — https://www.openstreetmap.org/way/239298194
UPDATE places
   SET latitude      = 36.225303,
       longitude     = -6.066162,
       geo_precision = 'approximate',
       geo_source    = 'OpenStreetMap way/239298194 (ODbL)'
 WHERE id = 5
   AND name = 'Playa de El Palmar'
   AND latitude IS NULL;

-- 6 · Playa de Los Caños de Meca (Barbate)
-- © OpenStreetMap contributors — https://www.openstreetmap.org/relation/3988201
UPDATE places
   SET latitude      = 36.184843,
       longitude     = -6.032266,
       geo_precision = 'approximate',
       geo_source    = 'OpenStreetMap relation/3988201 (ODbL)'
 WHERE id = 6
   AND name = 'Playa de Los Caños de Meca'
   AND latitude IS NULL;

-- 8 · Playa del Carmen (Barbate)
-- © OpenStreetMap contributors — https://www.openstreetmap.org/way/186218098
UPDATE places
   SET latitude      = 36.183716,
       longitude     = -5.911804,
       geo_precision = 'approximate',
       geo_source    = 'OpenStreetMap way/186218098 (ODbL)'
 WHERE id = 8
   AND name = 'Playa del Carmen'
   AND latitude IS NULL;

-- 9 · Castillo de Medina Sidonia (Medina Sidonia)
-- © OpenStreetMap contributors — https://www.openstreetmap.org/way/186301308
UPDATE places
   SET latitude      = 36.455852,
       longitude     = -5.924589,
       geo_precision = 'exact',
       geo_source    = 'OpenStreetMap way/186301308 (ODbL)'
 WHERE id = 9
   AND name = 'Castillo de Medina Sidonia'
   AND latitude IS NULL;

-- 10 · Acueducto romano de Santa Lucía (Vejer de la Frontera)
-- © OpenStreetMap contributors — https://www.openstreetmap.org/way/712990289
UPDATE places
   SET latitude      = 36.269482,
       longitude     = -5.977416,
       geo_precision = 'exact',
       geo_source    = 'OpenStreetMap way/712990289 (ODbL)'
 WHERE id = 10
   AND name = 'Acueducto romano de Santa Lucía'
   AND latitude IS NULL;

-- 11 · Torre del Tajo (Barbate)
-- © OpenStreetMap contributors — https://www.openstreetmap.org/node/1002775818
UPDATE places
   SET latitude      = 36.178892,
       longitude     = -5.972875,
       geo_precision = 'exact',
       geo_source    = 'OpenStreetMap node/1002775818 (ODbL)'
 WHERE id = 11
   AND name = 'Torre del Tajo'
   AND latitude IS NULL;

COMMIT;
