-- =============================================================================
-- Migración 009 (subida): sesiones con token, límite de intentos e integridad
-- de favoritos
-- =============================================================================
-- Acompaña al backend con autenticación por token (fase 12). Debe aplicarse a
-- la vez que ese código: sin estas tablas, el login y los favoritos fallan.
--
-- 1. favorites: user_id y place_id pasan a ser NOT NULL y se añade
--    UNIQUE (user_id, place_id): un lugar solo puede estar una vez en los
--    favoritos de cada usuario. No borra ni cambia ningún favorito.
-- 2. user_sessions: sesiones iniciadas. Guarda solo el SHA-256 del token
--    (token_hash), nunca el token. Fechas en UTC.
-- 3. auth_attempts: intentos de login y registros recientes, para limitar el
--    abuso. Guarda el SHA-256 del correo o de la IP, no el dato en claro.
--
-- Comprobaciones previas (ambas deben devolver 0):
--   SELECT COUNT(*) FROM favorites WHERE user_id IS NULL OR place_id IS NULL;
--   SELECT COUNT(*) FROM (SELECT user_id, place_id FROM favorites
--                         GROUP BY user_id, place_id HAVING COUNT(*) > 1) d;
-- Si no lo fueran, el paso 1 se detiene con un error SIN cambiar nada (modo
-- estricto: MySQL no convierte NULL en 0 ni crea el índice con duplicados) y
-- hay que revisar esos favoritos a mano antes de repetir la migración.
--
-- ALTER/CREATE TABLE confirman la transacción de forma implícita, así que esta
-- migración no puede ser una única transacción. En su lugar, cada paso es
-- atómico por sí mismo e idempotente: si se repite, no hace nada.
-- Antes de aplicarla, haz una copia de seguridad:
--   mysqldump --single-transaction --no-tablespaces -u <usuario> -p ijanda > backup_antes_009.sql
-- Para revertirla, usa 009_auth_sessions_security.down.sql.
-- =============================================================================

SET @ijanda_old_sql_mode = @@SESSION.sql_mode;
SET SESSION sql_mode = 'STRICT_ALL_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- 1. Integridad de favoritos (solo si aún no está aplicada).
SET @ijanda_has_unique = (
    SELECT COUNT(*) FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = 'favorites'
      AND index_name = 'uq_favorites_user_place'
);
SET @ijanda_sql = IF(@ijanda_has_unique = 0,
    'ALTER TABLE favorites
         MODIFY user_id INT NOT NULL,
         MODIFY place_id INT NOT NULL,
         ADD UNIQUE KEY uq_favorites_user_place (user_id, place_id)',
    'DO 0');
PREPARE ijanda_stmt FROM @ijanda_sql;
EXECUTE ijanda_stmt;
DEALLOCATE PREPARE ijanda_stmt;

-- 2. Sesiones
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    created_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    last_used_at DATETIME NULL,
    revoked_at DATETIME NULL,
    UNIQUE KEY uq_user_sessions_token (token_hash),
    KEY idx_user_sessions_user (user_id),
    KEY idx_user_sessions_expires (expires_at),
    CONSTRAINT fk_user_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- 3. Intentos de autenticación
CREATE TABLE IF NOT EXISTS auth_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(20) NOT NULL,
    subject_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    attempted_at DATETIME NOT NULL,
    KEY idx_auth_attempts_lookup (action, subject_hash, attempted_at),
    KEY idx_auth_attempts_time (attempted_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

SET SESSION sql_mode = @ijanda_old_sql_mode;
