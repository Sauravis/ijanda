#!/bin/sh
# Crea el usuario de la API con privilegios mínimos (los de ijanda-php/database/usuario_mysql.md).
# Lo ejecuta la imagen oficial de MySQL una sola vez, al inicializar un volumen de datos vacío.
# DB_USER y DB_PASS llegan desde docker-compose.yml (.env). No uses comillas simples en DB_PASS.
set -eu

: "${DB_USER:?Falta DB_USER}"
: "${DB_PASS:?Falta DB_PASS}"

MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --protocol=socket -uroot <<SQL
CREATE USER IF NOT EXISTS '${DB_USER}'@'%' IDENTIFIED BY '${DB_PASS}';
GRANT SELECT ON ijanda.categories TO '${DB_USER}'@'%';
GRANT SELECT ON ijanda.places TO '${DB_USER}'@'%';
GRANT SELECT ON ijanda.events TO '${DB_USER}'@'%';
GRANT SELECT, INSERT ON ijanda.users TO '${DB_USER}'@'%';
GRANT SELECT, INSERT, DELETE ON ijanda.favorites TO '${DB_USER}'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON ijanda.user_sessions TO '${DB_USER}'@'%';
GRANT SELECT, INSERT, DELETE ON ijanda.auth_attempts TO '${DB_USER}'@'%';
SQL

echo "iJanda: usuario de la API '${DB_USER}' creado con privilegios mínimos."
