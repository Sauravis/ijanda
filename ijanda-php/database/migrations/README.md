# Migraciones de la base de datos

Cambios de estructura y de datos de la base de datos `ijanda` (MySQL 8.0.16 o superior, por las restricciones `CHECK`), en orden. Cada cambio queda en un archivo SQL para que se pueda revisar y repetir.

## Archivos

| N.º | Subida | Bajada | Qué hace |
|-----|--------|--------|----------|
| 001 | `001_add_place_coordinates.up.sql` | `001_add_place_coordinates.down.sql` | Añade a `places` las columnas opcionales `latitude`, `longitude`, `geo_precision` y `geo_source`, con sus restricciones. |
| 002 | `002_place_coordinates_data.sql` | — | Guarda las coordenadas verificadas de seis lugares (id 5, 6, 8, 9, 10 y 11). Solo escribe si `latitude IS NULL`. Datos © OpenStreetMap contributors (ODbL). |
| 003 | `003_events_model.up.sql` | `003_events_model.down.sql` | Nuevo modelo de `events`: `date` pasa a `start_date` y se añaden fecha de fin, horarios, ubicación en texto, precio, enlace, estado, fuente y serie. La ubicación es opcional. |
| 004 | `004_remove_demo_events.up.sql` | `004_remove_demo_events.down.sql` | Retira los tres eventos ficticios de demostración (id 1, 2 y 3). La bajada los vuelve a insertar con sus valores originales. |

La 002 no tiene bajada: para deshacerla, restaura la copia de seguridad de `places`, o pon a `NULL` las cuatro columnas geográficas de esos seis lugares.

## Instalación nueva

Para una base de datos que todavía no existe, ejecuta solo el esquema:

```bash
mysql --default-character-set=utf8mb4 -u <usuario> -p < ../database_schema.sql
```

`database_schema.sql` ya contiene la estructura de 001 (columnas geográficas de `places`) y de 003 (modelo de `events`). Inserta los datos de demostración de usuarios, categorías, lugares y favoritos, y deja `events` vacía: ya no incluye los eventos ficticios que retira 004.

- **No apliques 001, 003 ni 004.** No hacen falta, y 001 y 003 fallarían porque esas columnas ya existen.
- **002 (opcional):** el esquema no incluye las coordenadas. Para que los seis lugares verificados aparezcan en el mapa, ejecuta después `002_place_coordinates_data.sql`.

## Base de datos existente

Para una base creada con una versión anterior del esquema, haz una copia de seguridad y aplica, en orden, solo las migraciones que falten:

```bash
mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda > backup_ijanda.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 001_add_place_coordinates.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 002_place_coordinates_data.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 003_events_model.up.sql
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < 004_remove_demo_events.up.sql
```

Cómo saber cuáles faltan:

| Si en la base… | …ya está aplicada |
|----------------|-------------------|
| `places` tiene la columna `latitude` | 001 |
| los lugares 5, 6, 8, 9, 10 y 11 tienen coordenadas | 002 |
| `events` tiene `start_date` (y no `date`) | 003 |
| `events` ya no tiene los eventos ficticios de id 1, 2 y 3 | 004 |

Para revertir, ejecuta las bajadas en orden inverso: 004, luego 003, luego 001.

## Normas

- **Copia de seguridad antes de cada migración.** En MySQL, `ALTER TABLE` confirma la transacción de forma implícita y no se puede deshacer con `ROLLBACK`.
- **Cliente en `utf8mb4`** (`--default-character-set=utf8mb4`). Los datos llevan tildes y las migraciones de datos comparan textos en binario.
- **Las migraciones de datos comprueban lo que tocan.** No dependen solo del `id`: comprueban también nombre, fecha u otros valores, y no sobrescriben datos que hayan cambiado.
- **Sin datos inventados.** Los eventos reales se incorporan en migraciones posteriores, una fila por edición y con fuente verificable (columna `source`). Por ahora `source` admite `NULL`; se hará obligatoria cuando todos los eventos tengan fuente.
- **Archivos ya aplicados.** Si hace falta un cambio sobre una migración ya ejecutada, crea una migración nueva en lugar de editar la antigua.
