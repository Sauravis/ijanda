-- =============================================================================
-- Migración 003 (subida): nuevo modelo de eventos
-- =============================================================================
-- Amplía la tabla `events` para la agenda turística. Conserva todos los datos:
-- la columna `date` pasa a llamarse `start_date` con el mismo valor y el resto
-- de columnas nuevas quedan vacías (status = 'scheduled').
--
--   start_date    Primer día del evento (antes `date`). Obligatorio.
--   end_date      Último día, para eventos de varios días. NULL = un solo día.
--   start_time    Hora de inicio (hora local de España). Opcional.
--   end_time      Hora de fin. Opcional; puede ser menor que la de inicio si el
--                 evento termina pasada la medianoche.
--   venue         Lugar en texto libre (p. ej. una plaza o un recinto que no
--                 está en `places`). Opcional.
--   municipality  Municipio en texto, con los mismos nombres que usa la app.
--                 Opcional.
--   place_id      Lugar de `places` (sin cambios). Opcional.
--   is_free       1 = gratuito, 0 = de pago, NULL = no consta.
--   price_text    Precio tal como lo publica la fuente. Opcional.
--   url           Información oficial o venta de entradas (solo https://).
--   status        scheduled | cancelled | postponed.
--   source        Fuente de la información. Opcional por ahora.
--   series        Identificador común de las ediciones de una misma celebración
--                 (sin recurrencia automática: cada edición es un registro).
--
-- La ubicación (venue, municipality, place_id) es opcional a propósito: un evento
-- puede publicarse con la ubicación aún sin confirmar, sin inventar ningún dato.
--
-- Compatibilidad: GET /events sigue devolviendo `date` (alias de start_date)
-- mientras el frontend se adapta. Esta migración y ese cambio de la API deben
-- aplicarse juntos.
--
-- IMPORTANTE: ALTER TABLE confirma la transacción de forma implícita y no puede
-- deshacerse con ROLLBACK. Antes de ejecutarla, haz una copia:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda events > backup_events.sql
-- y comprueba que no hay eventos sin fecha (si los hubiera, la migración falla
-- en lugar de inventar una):
--   SELECT COUNT(*) FROM events WHERE `date` IS NULL;   -- debe ser 0
-- Para revertirla, usa 003_events_model.down.sql.
-- =============================================================================

ALTER TABLE events
    CHANGE COLUMN `date` start_date DATE NOT NULL,
    ADD COLUMN end_date     DATE NULL DEFAULT NULL AFTER start_date,
    ADD COLUMN start_time   TIME NULL DEFAULT NULL AFTER end_date,
    ADD COLUMN end_time     TIME NULL DEFAULT NULL AFTER start_time,
    ADD COLUMN venue        VARCHAR(150) NULL DEFAULT NULL AFTER end_time,
    ADD COLUMN municipality VARCHAR(100) NULL DEFAULT NULL AFTER venue,
    ADD COLUMN is_free      TINYINT NULL DEFAULT NULL AFTER place_id,
    ADD COLUMN price_text   VARCHAR(255) NULL DEFAULT NULL AFTER is_free,
    ADD COLUMN url          VARCHAR(500) NULL DEFAULT NULL AFTER price_text,
    ADD COLUMN status       ENUM('scheduled', 'cancelled', 'postponed') NOT NULL DEFAULT 'scheduled' AFTER url,
    ADD COLUMN source       VARCHAR(255) NULL DEFAULT NULL AFTER status,
    ADD COLUMN series       VARCHAR(100) NULL DEFAULT NULL AFTER source,
    ADD INDEX idx_events_start_date (start_date),
    ADD INDEX idx_events_series (series),
    ADD CONSTRAINT chk_events_date_range CHECK (end_date IS NULL OR end_date >= start_date),
    ADD CONSTRAINT chk_events_time_pair CHECK (end_time IS NULL OR start_time IS NOT NULL),
    ADD CONSTRAINT chk_events_url CHECK (url IS NULL OR url LIKE 'https://%'),
    ADD CONSTRAINT chk_events_is_free CHECK (is_free IS NULL OR is_free IN (0, 1));
