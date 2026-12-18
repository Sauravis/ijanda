-- =============================================================================
-- Migración 009 (bajada): revierte 009_auth_sessions_security.up.sql
-- =============================================================================
-- - Elimina las tablas user_sessions y auth_attempts. Se pierden las sesiones
--   abiertas (todos los usuarios tendrán que volver a iniciar sesión) y el
--   registro de intentos recientes. No contienen otros datos.
-- - favorites vuelve a admitir NULL y pierde el índice único. No se borra ni se
--   modifica ningún favorito.
--
-- Revierte también el código del backend a la versión anterior a la fase 12:
-- el backend con tokens necesita estas tablas.
--
-- Idempotente: si ya está revertida, no hace nada. ALTER/DROP TABLE no se
-- pueden deshacer con ROLLBACK; haz antes una copia de seguridad.
-- =============================================================================

DROP TABLE IF EXISTS auth_attempts;
DROP TABLE IF EXISTS user_sessions;

SET @ijanda_has_unique = (
    SELECT COUNT(*) FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = 'favorites'
      AND index_name = 'uq_favorites_user_place'
);
SET @ijanda_sql = IF(@ijanda_has_unique > 0,
    'ALTER TABLE favorites
         DROP INDEX uq_favorites_user_place,
         MODIFY user_id INT NULL DEFAULT NULL,
         MODIFY place_id INT NULL DEFAULT NULL',
    'DO 0');
PREPARE ijanda_stmt FROM @ijanda_sql;
EXECUTE ijanda_stmt;
DEALLOCATE PREPARE ijanda_stmt;
