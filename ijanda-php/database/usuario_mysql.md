# Usuario de MySQL con privilegios mínimos

La API no necesita ser `root`. Si alguien consiguiera ejecutar SQL a través de
ella, con `root` podría borrar bases de datos, crear usuarios o leer otras bases.
Con un usuario propio, solo puede hacer lo que la API ya hace.

Las migraciones y la instalación (`database_schema.sql`) se siguen ejecutando
con un usuario administrador; el usuario de la API solo se usa en `.env`.

## Permisos que necesita la API

| Tabla           | Permisos                         | Motivo                                              |
|-----------------|----------------------------------|-----------------------------------------------------|
| `categories`    | SELECT                           | Listado de categorías                               |
| `places`        | SELECT                           | Lugares, fichas y búsqueda                          |
| `events`        | SELECT                           | Agenda                                              |
| `users`         | SELECT, INSERT                   | Login y registro                                    |
| `favorites`     | SELECT, INSERT, DELETE           | Favoritos del usuario de la sesión                  |
| `user_sessions` | SELECT, INSERT, UPDATE, DELETE   | Crear, usar, cerrar y limpiar sesiones              |
| `auth_attempts` | SELECT, INSERT, DELETE           | Límite de intentos y limpieza de intentos antiguos  |

Sin permisos de estructura (CREATE, ALTER, DROP), ni GRANT, FILE, PROCESS o SUPER.

## Crear el usuario

Ejecuta como administrador, cambiando `<contraseña-segura>` por una contraseña
larga y aleatoria (no la reutilices):

```sql
CREATE USER 'ijanda_app'@'localhost' IDENTIFIED BY '<contraseña-segura>';

GRANT SELECT ON ijanda.categories TO 'ijanda_app'@'localhost';
GRANT SELECT ON ijanda.places TO 'ijanda_app'@'localhost';
GRANT SELECT ON ijanda.events TO 'ijanda_app'@'localhost';
GRANT SELECT, INSERT ON ijanda.users TO 'ijanda_app'@'localhost';
GRANT SELECT, INSERT, DELETE ON ijanda.favorites TO 'ijanda_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON ijanda.user_sessions TO 'ijanda_app'@'localhost';
GRANT SELECT, INSERT, DELETE ON ijanda.auth_attempts TO 'ijanda_app'@'localhost';
```

`user_sessions` y `auth_attempts` las crea la migración 009: aplícala antes de
conceder sus permisos. Si la API se conecta desde otra máquina, cambia
`'localhost'` por su dirección (nunca `'%'` si se puede evitar).

Después, en `ijanda-php/.env`:

```
DB_USER=ijanda_app
DB_PASS=<contraseña-segura>
```

## Comprobar

```sql
SHOW GRANTS FOR 'ijanda_app'@'localhost';
```

Con ese usuario, `SELECT` sobre `places` debe funcionar y, por ejemplo,
`DROP TABLE places` o `SELECT * FROM mysql.user` deben fallar con
«command denied».

## Notas

- Si más adelante una nueva funcionalidad necesita otro permiso (por ejemplo,
  editar el perfil requeriría UPDATE en `users`), se añade solo ese permiso.
- No guardes `.env` en Git (ya está en `.gitignore`).
