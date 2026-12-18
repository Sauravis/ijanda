# Migraciones de la base de datos

Cambios de estructura y de datos de la base de datos `ijanda` (MySQL 8.0.16 o superior, por las restricciones `CHECK`), en orden. Cada cambio queda en un archivo SQL para que se pueda revisar y repetir.

## Archivos

| N.º | Subida | Bajada | Qué hace |
|-----|--------|--------|----------|
| 001 | `001_add_place_coordinates.up.sql` | `001_add_place_coordinates.down.sql` | Añade a `places` las columnas opcionales `latitude`, `longitude`, `geo_precision` y `geo_source`, con sus restricciones. |
| 002 | `002_place_coordinates_data.sql` | — | Guarda las coordenadas verificadas de seis lugares (id 5, 6, 8, 9, 10 y 11). Solo escribe si `latitude IS NULL`. Datos © OpenStreetMap contributors (ODbL). |
| 003 | `003_events_model.up.sql` | `003_events_model.down.sql` | Nuevo modelo de `events`: `date` pasa a `start_date` y se añaden fecha de fin, horarios, ubicación en texto, precio, enlace, estado, fuente y serie. La ubicación es opcional. |
| 004 | `004_remove_demo_events.up.sql` | `004_remove_demo_events.down.sql` | Retira los tres eventos ficticios de demostración (id 1, 2 y 3). La bajada los vuelve a insertar con sus valores originales. |
| 005 | `005_events_navidad_2026.up.sql` | `005_events_navidad_2026.down.sql` | Inserta 12 eventos reales de Navidad 2026-2027 de Barbate y Vejer de la Frontera (18/12/2026 – 03/01/2027), cada uno con la URL oficial donde se comprobó en `source`. Es idempotente. La bajada borra solo esas filas, y solo si no se han editado. |
| 006 | `006_clean_place_locations.up.sql` | `006_clean_place_locations.down.sql` | Quita las notas internas que se mostraban en `location` de los lugares 12 (queda «Tarifa») y 22 (queda «Chiclana de la Frontera»). No cambia municipios. La bajada restaura los textos anteriores. |
| 007 | `007_withdraw_place_images.up.sql` | `007_withdraw_place_images.down.sql` | Retira la imagen (`image = NULL`) de los lugares 13, 14, 16, 17 y 18 por problemas de derechos, marca de agua o contenido caducado; la app muestra el fondo alternativo. No borra ni mueve archivos. La bajada vuelve a asignar las imágenes. Inventario de créditos en `ijanda/assets/images/credits.json`. |
| 008 | `008_approved_place_images.up.sql` | `008_approved_place_images.down.sql` | Solo la columna `image` de 19 lugares: 11 pasan a fotografías de Wikimedia Commons con autor y licencia verificados, y 8 quedan sin imagen (`NULL`) hasta tener una aprobada. No borra archivos. La bajada restaura los valores anteriores. Requiere 007. |
| 009 | `009_auth_sessions_security.up.sql` | `009_auth_sessions_security.down.sql` | Seguridad (fase 12): crea `user_sessions` (sesiones con token; solo se guarda su SHA-256) y `auth_attempts` (límite de intentos de login y registro), y añade a `favorites` `NOT NULL` y `UNIQUE (user_id, place_id)`. No cambia ningún favorito; si hubiera duplicados o nulos, se detiene sin modificar nada. Idempotente. **Obligatoria con el backend de la fase 12**: sin ella fallan el login y los favoritos. La bajada elimina las dos tablas (se cierran todas las sesiones) y quita las restricciones. |

La 002 no tiene bajada: para deshacerla, restaura la copia de seguridad de `places`, o pon a `NULL` las cuatro columnas geográficas de esos seis lugares.

## Instalación nueva

Para una base de datos que todavía no existe, ejecuta solo el esquema:

```bash
mysql --default-character-set=utf8mb4 -u <usuario> -p < ../database_schema.sql
```

`database_schema.sql` ya contiene la estructura de 001 (columnas geográficas de `places`), de 003 (modelo de `events`) y de 009 (sesiones, intentos y restricciones de `favorites`). Inserta los datos de demostración de usuarios, categorías, lugares y favoritos, y deja `events` vacía: ya no incluye los eventos ficticios que retira 004.

- **No apliques 001, 003, 004, 006, 007, 008 ni 009.** No hacen falta, y 001 y 003 fallarían porque esas columnas ya existen. El esquema ya incluye las ubicaciones limpias de 006, las imágenes de 007 y 008 y las tablas de 009.
- **Usuario de MySQL para la API:** no uses `root` en `.env`; crea un usuario con privilegios mínimos siguiendo `../usuario_mysql.md`.
- **002 (opcional):** el esquema no incluye las coordenadas. Para que los seis lugares verificados aparezcan en el mapa, ejecuta después `002_place_coordinates_data.sql`.
- **005 (opcional):** el esquema no incluye eventos. Para cargar los eventos reales de Navidad 2026-2027, ejecuta después `005_events_navidad_2026.up.sql`. Pasadas sus fechas, la app los muestra en «Eventos anteriores».

## Base de datos existente

Para una base creada con una versión anterior del esquema, haz una copia de seguridad y aplica, en orden, solo las migraciones que falten:

```bash
mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda > backup_ijanda.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 001_add_place_coordinates.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 002_place_coordinates_data.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 003_events_model.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 004_remove_demo_events.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 005_events_navidad_2026.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 006_clean_place_locations.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 007_withdraw_place_images.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 008_approved_place_images.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 009_auth_sessions_security.up.sql
```

Antes de 009, comprueba que no hay favoritos duplicados ni nulos (las dos consultas deben devolver 0; están también en la cabecera de la migración):

```sql
SELECT COUNT(*) FROM favorites WHERE user_id IS NULL OR place_id IS NULL;
SELECT COUNT(*) FROM (SELECT user_id, place_id FROM favorites GROUP BY user_id, place_id HAVING COUNT(*) > 1) d;
```

Cómo saber cuáles faltan:

| Si en la base… | …ya está aplicada |
|----------------|-------------------|
| `places` tiene la columna `latitude` | 001 |
| los lugares 5, 6, 8, 9, 10 y 11 tienen coordenadas | 002 |
| `events` tiene `start_date` (y no `date`) | 003 |
| `events` ya no tiene los eventos ficticios de id 1, 2 y 3 | 004 |
| `events` tiene filas con `source` en `barbate.es` o `turismovejer.es` («Poblado Navideño», «Tertulia flamenca»…) | 005 |
| la `location` de los lugares 12 y 22 ya no contiene notas entre paréntesis | 006 |
| los lugares 13, 14, 16, 17 y 18 tienen `image` NULL | 007 |
| las imágenes de `places` empiezan por `commons-` o son NULL | 008 |
| existen las tablas `user_sessions` y `auth_attempts` | 009 |

Para revertir, ejecuta las bajadas en orden inverso: 009, luego 008, luego 007, luego 006, luego 005, luego 004, luego 003, luego 001.

## Normas

- **Copia de seguridad antes de cada migración.** En MySQL, `ALTER TABLE` confirma la transacción de forma implícita y no se puede deshacer con `ROLLBACK`.
- **Cliente en `utf8mb4`** (`--default-character-set=utf8mb4`). Los datos llevan tildes y las migraciones de datos comparan textos en binario.
- **Las migraciones de datos comprueban lo que tocan.** No dependen solo del `id`: comprueban también nombre, fecha u otros valores, y no sobrescriben datos que hayan cambiado.
- **Sin datos inventados.** Los eventos reales se incorporan en migraciones de datos (como 005), una fila por edición y con fuente verificable (columna `source`): la página oficial concreta donde consta el evento. Lo que la fuente no publica (precio, hora de fin, descripción) se queda en `NULL`, y se excluyen los eventos aplazados sin nueva fecha o con datos contradictorios entre fuentes. Por ahora `source` admite `NULL`; se hará obligatoria cuando todos los eventos tengan fuente.
- **Imágenes solo con licencia verificada.** Una imagen nueva se registra primero en `ijanda/assets/images/credits.json` (autor, licencia, URL de origen, `verification_status: "verified"`); después se ejecuta `node generateImageMap.js` desde la raíz del repositorio y, por último, se asigna en `places.image` con una migración. Las imágenes que no están aprobadas en el manifiesto no entran en la app.
- **Migraciones con DDL (`ALTER`, `CREATE`):** no pueden ser una sola transacción en MySQL. Se escriben para que cada paso sea atómico, idempotente y se detenga sin cambios si los datos no cumplen las condiciones (como 009).
- **Archivos ya aplicados.** Si hace falta un cambio sobre una migración ya ejecutada, crea una migración nueva en lugar de editar la antigua.
