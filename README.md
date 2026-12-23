<p align="center">
  <img src="docs/presentacion/cabecera.jpg" alt="iJanda · Vive La Janda: guía turística móvil de los siete municipios de la comarca de La Janda (Cádiz), sobre una foto del Faro de Trafalgar al atardecer" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2053-1B1F23?logo=expo&logoColor=white" alt="Expo SDK 53">
  <img src="https://img.shields.io/badge/React%20Native-0.79-61DAFB?logo=react&logoColor=black" alt="React Native 0.79">
  <img src="https://img.shields.io/badge/PHP-8-777BB4?logo=php&logoColor=white" alt="PHP 8">
  <img src="https://img.shields.io/badge/Slim-4-719E40" alt="Slim 4">
  <img src="https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white" alt="MySQL 8">
  <a href="#ejecución-con-docker"><img src="https://img.shields.io/badge/demo-local%20con%20Docker-2496ED?logo=docker&logoColor=white" alt="Demo local con Docker"></a>
  <img src="https://img.shields.io/badge/Android-APK-3DDC84?logo=android&logoColor=white" alt="Android APK">
  <img src="https://img.shields.io/badge/proyecto-portfolio%20DAM-3E4A2B" alt="Proyecto de portfolio DAM">
</p>

<p align="center">
  <b>Guía turística móvil de la comarca de La Janda (Cádiz).</b><br>
  Playas, senderos, monumentos, gastronomía, fiestas y alojamiento, con buscador, mapa, agenda de eventos y favoritos guardados en una cuenta de usuario.
</p>

<p align="center">
  <a href="#ejecución-con-docker"><b>Pruébalo con Docker</b></a> ·
  <a href="#capturas-de-pantalla">Capturas</a> ·
  <a href="#funcionalidades">Funcionalidades</a> ·
  <a href="#tecnologías">Tecnologías</a> ·
  <a href="#arquitectura">Arquitectura</a> ·
  <a href="#instalación-y-ejecución-en-local">Instalación</a> ·
  <a href="#autor">Autor</a>
</p>

<p align="center">
  <img src="docs/presentacion/portada.jpg" alt="Cinco pantallas reales de iJanda en Android: categorías, ficha del Acueducto romano de Santa Lucía, portada con el Faro de Trafalgar, mapa con los lugares verificados y agenda de eventos" width="100%">
</p>

## Qué es iJanda

La Janda es una comarca gaditana con mucho que ofrecer, pero la información turística está repartida entre webs municipales, redes sociales y guías generalistas que suelen centrarse solo en la costa.

**iJanda reúne en una sola app** los lugares de interés de la comarca, organizados por categoría y municipio, con su ubicación en el mapa y una agenda de eventos. Cada persona puede guardar sus lugares favoritos en una cuenta propia, almacenada en el servidor.

<table>
  <tr>
    <td width="50%" valign="top">
      <b>🏖️ Costa</b><br>
      Barbate (con Zahara de los Atunes, Zahora y Los Caños de Meca), Conil de la Frontera y Vejer de la Frontera.
    </td>
    <td width="50%" valign="top">
      <b>🌳 Interior</b><br>
      Alcalá de los Gazules, Benalup-Casas Viejas, Medina Sidonia y Paterna de Rivera.
    </td>
  </tr>
</table>

La app reconoce estos siete municipios en el buscador. Algunos lugares cercanos que no pertenecen a la comarca (por ejemplo, en Tarifa o Chiclana) aparecen en su categoría, pero sin asignarse a ninguno de los siete.

Es un proyecto de portfolio del Ciclo Formativo de Grado Superior en **Desarrollo de Aplicaciones Multiplataforma (DAM)**, con un desarrollo móvil completo de principio a fin:

- una app nativa con navegación, estado global y diseño propio inspirado en el paisaje de la comarca;
- una API REST con autenticación por token y medidas de seguridad básicas frente a abusos;
- una base de datos relacional con migraciones documentadas;
- un APK de Android instalable y un entorno de desarrollo reproducible con Docker.

> [!TIP]
> **Pruébalo en tu equipo.** Solo necesitas Git y Docker:
>
> ```bash
> git clone https://github.com/Sauravis/ijanda.git && cd ijanda
> cp .env.example .env      # y cambia las dos contraseñas
> docker compose up --build
> ```
>
> Después, abre http://localhost:8081 y crea una cuenta. Los detalles están en [Ejecución con Docker](#ejecución-con-docker).

---

## Índice

- [Capturas de pantalla](#capturas-de-pantalla)
- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Ejecución con Docker](#ejecución-con-docker)
- [Instalación y ejecución en local](#instalación-y-ejecución-en-local)
- [Conexión entre la app y la API](#conexión-entre-la-app-y-la-api)
- [Generar el APK de Android](#generar-el-apk-de-android)
- [Base de datos](#base-de-datos)
- [Autenticación y seguridad](#autenticación-y-seguridad)
- [Imágenes: créditos y licencias](#imágenes-créditos-y-licencias)
- [Estado actual y pruebas realizadas](#estado-actual-y-pruebas-realizadas)
- [Autor](#autor)

---

## Capturas de pantalla

Capturas reales de la app en Android: seis en un dispositivo físico y las de Categorías y Eventos en el emulador de Android Studio, con la misma resolución y densidad de pantalla.

### Descubrir La Janda

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/inicio.jpg" width="200" alt="Inicio: portada con el Faro de Trafalgar y acceso, registro y créditos"><br>
      <b>Inicio</b><br>
      <sub>Portada con acceso, registro y créditos</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/categorias.jpg" width="200" alt="Categorías: Senderos, Playas, Monumentos, Gastronomía, Fiestas y Alojamiento"><br>
      <b>Categorías</b><br>
      <sub>Las seis categorías de lugares</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/buscador.jpg" width="200" alt="Buscador: búsqueda por texto con filtros por categoría y municipio"><br>
      <b>Buscador</b><br>
      <sub>Texto libre y filtros por categoría y municipio</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/detalle.jpg" width="200" alt="Ficha de lugar: Acueducto romano de Santa Lucía, en Vejer de la Frontera"><br>
      <b>Ficha de lugar</b><br>
      <sub>Imagen, categoría, municipio y descripción</sub>
    </td>
  </tr>
</table>

### Planificar la visita

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/mapa.jpg" width="200" alt="Mapa: lugares con ubicación verificada, exacta o aproximada"><br>
      <b>Mapa</b><br>
      <sub>Ubicaciones exactas y aproximadas</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/eventos.jpg" width="200" alt="Eventos: calendario mensual con los días con eventos y próximos eventos"><br>
      <b>Eventos</b><br>
      <sub>Calendario y próximos eventos</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/favoritos.jpg" width="200" alt="Favoritos: lugares guardados en la cuenta"><br>
      <b>Favoritos</b><br>
      <sub>Lugares guardados en la cuenta</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <img src="docs/screenshots/creditos.jpg" width="200" alt="Créditos: autor, licencia y origen de cada fotografía"><br>
      <b>Créditos</b><br>
      <sub>Autor, licencia y origen de cada foto</sub>
    </td>
  </tr>
</table>

---

## Funcionalidades

### 🔑 Acceso

- **Portada** con fotografía de cabecera y acceso a iniciar sesión, crear cuenta y consultar los créditos de las fotografías. Es lo único disponible sin cuenta.
- **Registro e inicio de sesión** con validación en la app y en la API.
- **Sesión persistente:** el token se guarda en el dispositivo y caduca según lo configurado en la API.

### 🧭 Exploración (con la sesión iniciada)

- **Exploración por categorías:** Senderos, Playas, Monumentos, Gastronomía, Fiestas y Alojamiento, cada una con su fotografía.
- **Listado de lugares** por categoría y **ficha de cada lugar** con imagen, descripción, municipio y crédito de la fotografía.
- **Buscador** por texto (insensible a mayúsculas y tildes) con filtros combinables por categoría y municipio. Reconoce alias de localidades; por ejemplo, «Zahara de los Atunes» o «Caños de Meca» cuentan como Barbate.

### 🗺️ Mapa y agenda

- **Mapa** basado en OpenStreetMap y Leaflet, que distingue entre ubicaciones exactas y aproximadas (por ejemplo, una playa extensa). Solo se muestran los lugares con coordenadas verificadas.
- **Agenda de eventos** con calendario mensual, separación entre próximos y pasados, y acceso desde cada evento a su día en el calendario.

### ❤️ Cuenta de usuario

- **Favoritos** guardados en el servidor: se añaden y quitan desde la ficha del lugar y se consultan en su propia pestaña.
- **Perfil** con los datos de la cuenta, acceso a favoritos y a créditos, y **cierre de sesión**, que también invalida el token en el servidor.

### 📷 Créditos fotográficos

- **Pantalla de créditos** con autor, licencia, fuente y modificaciones de cada imagen, y crédito visible en cada ficha.

### Navegación

Barra inferior con cuatro pestañas (**Explorar**, **Eventos**, **Favoritos** y **Perfil**), cada una con su propia pila de pantallas.

---

## Tecnologías

### Frontend (`ijanda/`)

| Tecnología | Uso |
| --- | --- |
| React Native 0.79 + React 19 | Interfaz de la app (nueva arquitectura, motor Hermes) |
| Expo SDK 53 | Herramientas, compilación y módulos nativos |
| React Navigation 7 | Pestañas inferiores y pilas de navegación |
| React Context | Estado global de favoritos |
| AsyncStorage | Persistencia local de la sesión |
| react-native-calendars | Calendario de la agenda de eventos |
| Leaflet + OpenStreetMap | Mapa, integrado como componente DOM de Expo |
| react-native-reanimated | Animaciones |
| react-native-web | Versión web para desarrollo y pruebas |
| expo-build-properties | Configuración nativa de Android |
| Fraunces + Inter | Tipografías de la interfaz |

### Backend (`ijanda-php/`)

| Tecnología | Uso |
| --- | --- |
| PHP 8 | Lenguaje del servidor (PHP 8.4 en la imagen de Docker) |
| Slim 4 + slim/psr7 | Framework de la API REST y mensajes PSR-7 |
| PHP-DI 7 | Contenedor de dependencias |
| vlucas/phpdotenv | Configuración mediante archivo `.env` |
| MySQL 8 (PDO) | Base de datos relacional |
| Composer | Gestión de dependencias |

### Entorno

| Herramienta | Uso |
| --- | --- |
| Docker Compose | Entorno de desarrollo con MySQL, API y app web |
| Gradle + SDK de Android | Compilación local del APK |

---

## Arquitectura

```
┌────────────────────────────┐        HTTP / JSON         ┌──────────────────────────┐       PDO      ┌───────────┐
│  App React Native (Expo)   │  ───────────────────────▶  │   API REST · PHP Slim 4  │  ───────────▶  │  MySQL 8  │
│  Android · Web (desarrollo)│  ◀───────────────────────  │  Auth por token Bearer   │  ◀───────────  │           │
└────────────────────────────┘                            └──────────────────────────┘                └───────────┘
       │
       └── Imágenes empaquetadas en la app (assets) + manifiesto de créditos
```

- **La app** consume la API mediante `fetch` desde una capa de servicios (`src/services/`). Las pantallas no llaman directamente a la red.
- **La API** es *stateless*: cada petición autenticada envía `Authorization: Bearer <token>`, y el servidor lo valida contra la tabla de sesiones.
- **Las imágenes** van dentro de la app. Un script genera el mapa de imágenes a partir del manifiesto de créditos y se detiene si a alguna foto le falta su atribución.

### Endpoints de la API

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/` | Público | Comprobación de estado |
| POST | `/users` | Público | Registro |
| POST | `/login` | Público | Inicio de sesión (devuelve el token) |
| GET | `/categories` | Público | Categorías |
| GET | `/places` | Público | Lugares de una categoría (`?name=`, obligatorio) |
| POST | `/places/by-ids` | Público | Lugares por lista de identificadores |
| GET | `/place` | Público | Detalle de un lugar (`?id=`) |
| GET | `/events` | Público | Eventos (filtros opcionales `?date=`, `?from=` y `?to=`) |
| GET | `/me` | Token | Usuario de la sesión |
| POST | `/logout` | Token | Cierre de sesión (revoca el token) |
| GET | `/favorites` | Token | Favoritos del usuario |
| POST | `/favorites` | Token | Añadir favorito |
| GET | `/favorites/check` | Token | Comprobar si un lugar es favorito |
| DELETE | `/favorites` | Token | Quitar favorito |

---

## Estructura del repositorio

```
.
├── docker-compose.yml         # Entorno de desarrollo con Docker (db, api, web)
├── .env.example               # Variables de Docker Compose (sin credenciales reales)
├── docker/mysql/              # Script que crea el usuario MySQL de la API
├── docs/
│   ├── presentacion/          # Cabecera y composición de pantallas del README
│   └── screenshots/           # Capturas reales de la app en Android
├── generateImageMap.js        # Genera ijanda/assets/imageMap.js desde credits.json
├── ijanda/                    # App React Native (Expo)
│   ├── App.js
│   ├── AppNavigator.js        # Pestañas y pilas de navegación
│   ├── app.json               # Configuración de Expo (incluida la de Android)
│   ├── assets/
│   │   ├── images/            # Fotografías y credits.json (manifiesto de créditos)
│   │   └── imageMap.js        # Generado: no editar a mano
│   └── src/
│       ├── components/        # Tarjetas, botón de favorito, mapa, créditos, UI común
│       ├── constants/         # Categorías, municipios, mapa, idioma del calendario
│       ├── context/           # FavoriteContext (estado global de favoritos)
│       ├── screens/           # Portada, acceso y pantallas de la app
│       ├── services/          # api, autenticación, sesión y lugares
│       ├── theme/             # Colores, tipografía y espaciado
│       └── utils/             # Fechas, eventos, búsqueda, geografía, imágenes
└── ijanda-php/                # API REST
    ├── public/index.php       # Punto de entrada y middleware
    ├── src/
    │   ├── routes.php         # Definición de rutas
    │   ├── auth.php           # Sesiones, tokens y control de intentos
    │   ├── security.php       # CORS y cabeceras de seguridad
    │   ├── db.php             # Conexión PDO
    │   └── support.php        # Utilidades y validación
    ├── database/
    │   ├── database_schema.sql    # Esquema completo y datos de demostración
    │   ├── migrations/            # Migraciones 001–009 y su guía
    │   └── usuario_mysql.md       # Usuario MySQL con privilegios mínimos
    ├── composer.json
    └── .env.example
```

---

## Ejecución con Docker

La forma más rápida de probar iJanda: solo necesitas **Git** y **Docker** (Docker Desktop en Windows y macOS, o Docker Engine con el plugin Compose en Linux). No hace falta instalar PHP, Composer, Node.js ni MySQL.

| Servicio | Contenido | Dirección |
| --- | --- | --- |
| `db` | MySQL 8.0 con los datos en un volumen persistente | Solo red interna |
| `api` | API PHP 8.4 (Slim 4) | http://localhost:8000 |
| `web` | App Expo en el navegador | http://localhost:8081 |

### Arrancar

```bash
git clone https://github.com/Sauravis/ijanda.git
cd ijanda
cp .env.example .env      # en Windows (PowerShell): copy .env.example .env
```

Edita `.env` y cambia las dos contraseñas (`MYSQL_ROOT_PASSWORD` y `DB_PASS`), sin usar los caracteres `$` ni `'`. Después:

```bash
docker compose up --build
```

El primer arranque tarda unos minutos: descarga las imágenes, instala las dependencias y carga en MySQL el esquema, los datos de demostración, las coordenadas verificadas (migración 002) y los eventos (migración 005). También crea el usuario de MySQL de la API con privilegios mínimos.

Cuando termine, abre **http://localhost:8081**, crea una cuenta y entra en la app.

### Detener

```bash
docker compose down        # detiene y elimina los contenedores; los datos se conservan
docker compose down -v     # además borra el volumen de MySQL (la próxima vez se carga de cero)
```

### Notas

- **Puertos:** si el 8000 o el 8081 ya están ocupados, cámbialos en `.env` (`API_PORT`, `EXPO_PORT`).
- **Código montado:** `ijanda/`, `ijanda-php/src` y `ijanda-php/public` se montan en los contenedores. Los cambios en PHP se aplican en la siguiente petición. Si Expo no recarga un cambio (pasa con algunas carpetas compartidas en Windows), reinicia el servicio con `docker compose restart web`.
- **Dependencias:** si cambias `package.json` o `composer.json`, reconstruye con `docker compose up --build -V`.
- **Base de datos:** los scripts de carga solo se ejecutan con el volumen vacío. Para volver a los datos iniciales, usa `docker compose down -v`.
- **App nativa:** el APK de Android se compila fuera de Docker (ver [Generar el APK de Android](#generar-el-apk-de-android)). Para Expo Go en un móvil, define en `.env` `REACT_NATIVE_PACKAGER_HOSTNAME` y `EXPO_PUBLIC_API_URL` con la IP de tu equipo en la red local.

---

## Instalación y ejecución en local

### Requisitos

- **Node.js** (LTS) y npm
- **PHP 8** con la extensión `pdo_mysql`
- **Composer**
- **MySQL 8**
- Para ejecutar en Android: un APK propio (ver [Generar el APK de Android](#generar-el-apk-de-android))

### 1. Clonar el repositorio

```bash
git clone https://github.com/Sauravis/ijanda.git
cd ijanda
```

### 2. Base de datos

Crea la base de datos a partir del esquema, que incluye la estructura y los datos de demostración:

```bash
cd ijanda-php/database
mysql --default-character-set=utf8mb4 -u <usuario> -p < database_schema.sql
```

Opcionalmente, para que los lugares con coordenadas verificadas aparezcan en el mapa, aplica después la migración `002`:

```bash
mysql --default-character-set=utf8mb4 -u <usuario> -p ijanda < migrations/002_place_coordinates_data.sql
```

En una instalación nueva **no** hay que aplicar el resto de migraciones: el esquema ya las incluye. Los detalles están en [`ijanda-php/database/migrations/README.md`](ijanda-php/database/migrations/README.md).

Para la API se recomienda un usuario de MySQL con privilegios mínimos, no `root`. Consulta [`ijanda-php/database/usuario_mysql.md`](ijanda-php/database/usuario_mysql.md).

### 3. API (backend)

```bash
cd ijanda-php
composer install
cp .env.example .env
```

Edita `.env` con tus propios datos de conexión (`DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`). El resto de variables tienen valores por defecto razonables y están comentadas en `.env.example`. **El archivo `.env` no se sube al repositorio.**

Arranca el servidor de desarrollo de PHP:

```bash
php -S localhost:8000 -t public
```

Comprueba que responde abriendo `http://localhost:8000/categories` en el navegador.

### 4. App (frontend)

```bash
cd ijanda
npm ci
npx expo start
```

Desde la consola de Expo puedes abrir la versión web (tecla `w`). Para usar la app en un móvil físico, configura antes la URL de la API como se explica a continuación.

---

## Conexión entre la app y la API

La URL de la API se define en un único punto, [`ijanda/src/services/api.js`](ijanda/src/services/api.js), y se lee de la variable de entorno `EXPO_PUBLIC_API_URL`:

```js
API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000'
```

| Escenario | Valor de `EXPO_PUBLIC_API_URL` |
| --- | --- |
| Web en el mismo PC | Sin definir (se usa `http://localhost:8000`) |
| Móvil físico (APK) | `http://<IP-del-PC-en-la-red-local>:8000` |

Para el móvil, crea el archivo `ijanda/.env.production.local` (o `.env.local` para desarrollo), que Git ignora:

```
EXPO_PUBLIC_API_URL=http://<IP-del-PC-en-la-red-local>:8000
```

Además, la API debe escuchar en todas las interfaces y no solo en `localhost`:

```bash
php -S 0.0.0.0:8000 -t public
```

El móvil y el PC deben estar en la misma red Wi-Fi, y el cortafuegos del PC debe permitir conexiones entrantes al puerto 8000 en la red privada.

> [!NOTE]
> En un APK, la URL queda fijada en el momento de compilar. Si cambia la IP del PC, hay que volver a generar el APK.

**CORS:** solo afecta a la versión web. Los orígenes permitidos se configuran en `CORS_ALLOWED_ORIGINS` del `.env` de la API. Las apps nativas no envían cabecera `Origin` y no necesitan estar en esa lista.

---

## Generar el APK de Android

El proyecto está preparado para generar un APK *release* de forma local y gratuita, sin servicios externos. Se necesitan el **JDK 17** y el **SDK de Android** (platform 35, build-tools 35.0.0 y NDK 27.1.12297006).

```bash
cd ijanda
npx expo prebuild -p android --clean
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

El APK se genera en `ijanda/android/app/build/outputs/apk/release/app-release.apk`.

- La carpeta `android/` se genera a partir de `app.json` y está excluida de Git.
- El paquete de la app es `com.ijanda.app`.
- Se permite tráfico HTTP sin cifrar (`usesCleartextTraffic`) para poder conectar con la API local durante el desarrollo. En un despliegue real, la API debería servirse por HTTPS.
- El APK resultante va firmado con el certificado de depuración. Sirve para instalarlo en un dispositivo propio, pero no para publicarlo en Google Play.

> [!WARNING]
> **Windows y rutas largas:** la compilación nativa de `react-native-reanimated` falla si la ruta del proyecto es demasiado larga (límite de 260 caracteres de Windows). Si ocurre, compila desde una copia del proyecto en una ruta corta, por ejemplo `C:\ij`.

---

## Base de datos

MySQL 8 con codificación `utf8mb4`. Los datos de demostración incluyen 6 categorías y 24 lugares; la migración 005 carga 12 eventos.

| Tabla | Contenido |
| --- | --- |
| `users` | Usuarios (contraseña almacenada como hash bcrypt) |
| `categories` | Las seis categorías de lugares |
| `places` | Lugares: descripción, municipio, imagen y coordenadas con su precisión y fuente |
| `events` | Eventos: fechas, horario, lugar, precio, enlace, estado y fuente |
| `favorites` | Relación usuario–lugar, sin duplicados (`UNIQUE (user_id, place_id)`) |
| `user_sessions` | Sesiones activas (solo se guarda el hash del token) |
| `auth_attempts` | Registro de intentos para limitar abusos |

Los cambios de esquema se han hecho mediante migraciones numeradas (001–009). Cada una tiene su propósito, su orden y, cuando procede, su reversión documentados en la [guía de migraciones](ijanda-php/database/migrations/README.md).

---

## Autenticación y seguridad

La API implementa autenticación por token propia, sin dependencias externas:

- **Tokens aleatorios de 256 bits** (`random_bytes`). La base de datos guarda solo su hash SHA-256, de modo que una filtración de la tabla no permite suplantar sesiones.
- **Caducidad configurable** (por defecto, 7 días) y **revocación en el cierre de sesión**.
- **Contraseñas con bcrypt** (`password_hash` / `password_verify`). Ante un correo inexistente se compara igualmente contra un hash ficticio, para no revelar qué cuentas existen por diferencias de tiempo.
- **Límite de intentos:** fallos de inicio de sesión por correo y por IP en una ventana de 15 minutos, y registros por IP y hora, todos configurables.
- **Validación en el servidor:** nombre de usuario de 3 a 50 caracteres, correo válido y contraseña de al menos 8 caracteres (y no más de 72 bytes, el límite de bcrypt).
- **CORS con lista blanca** de orígenes, sin comodín `*`.
- **Cabeceras de seguridad** (`X-Content-Type-Options`, `Content-Security-Policy`, `Referrer-Policy`), sin la cabecera `X-Powered-By`. Los errores se devuelven en JSON y, fuera del modo de depuración, sin detalles internos.
- **Usuario de MySQL con privilegios mínimos** para la API, también en el entorno de Docker.
- **Secretos fuera del repositorio:** los archivos `.env` están en `.gitignore`, y solo se versionan los `.env.example`, sin credenciales reales.

En la app, el token se guarda con AsyncStorage y se envía en la cabecera `Authorization` solo a las rutas protegidas.

---

## Imágenes: créditos y licencias

Todas las fotografías de la app proceden de **Wikimedia Commons** y se usan conforme a sus licencias libres. Cada una tiene una entrada en [`ijanda/assets/images/credits.json`](ijanda/assets/images/credits.json) con:

- autor, licencia y enlace a su texto legal;
- página de origen y atribución;
- modificaciones realizadas (recortes) y fecha de verificación.

| Licencia | Imágenes |
| --- | --- |
| CC BY-SA 4.0 | 17 |
| CC BY-SA 3.0 | 5 |
| CC BY-SA 2.5 | 1 |
| CC BY-SA 2.0 | 1 |
| CC BY 3.0 | 1 |
| CC BY 2.0 | 1 |
| CC0 | 1 |
| **Total** | **27** |

- **Imágenes ilustrativas:** 9 de ellas no muestran el lugar exacto, sino uno representativo de su tipo. La app lo indica con la etiqueta «Imagen ilustrativa» en la ficha y en la tarjeta, y con una nota en la pantalla de créditos.
- **Créditos visibles en la app:** cada ficha muestra el crédito de su foto, y la pantalla «Créditos de las fotografías» (accesible desde la portada y desde el Perfil) los reúne todos.
- **Validación de créditos:** el script [`generateImageMap.js`](generateImageMap.js) genera `ijanda/assets/imageMap.js` a partir del manifiesto y valida que cada entrada tenga los datos obligatorios. Si se añade o cambia una imagen, hay que actualizar `credits.json` y ejecutar:

```bash
node generateImageMap.js
```

**Imágenes de este README:**

- La cabecera ([`docs/presentacion/cabecera.jpg`](docs/presentacion/cabecera.jpg)) usa la fotografía [«Faro de Trafalgar al atardecer»](https://commons.wikimedia.org/wiki/File:Faro_de_Trafalgar_al_atardecer.jpg), de David Galindo Caballero, con licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). Se ha recortado, oscurecido y se le ha añadido texto. La cabecera resultante se distribuye con la misma licencia, CC BY-SA 4.0.
- Las capturas ([`docs/screenshots/`](docs/screenshots/)) y la composición de pantallas ([`docs/presentacion/portada.jpg`](docs/presentacion/portada.jpg)) muestran fotografías de la app; sus créditos están en `credits.json` y en la pantalla de créditos.

Los mapas usan teselas de **OpenStreetMap** (© colaboradores de OpenStreetMap, ODbL).

---

## Estado actual y pruebas realizadas

**Estado:** proyecto funcional en desarrollo local, con todas las funcionalidades descritas implementadas. La API no está desplegada en un servidor público: la app se conecta a una API local en la misma red.

### Pruebas realizadas

| Área | Cómo se ha probado | Resultado |
| --- | --- | --- |
| Autenticación en la app (registro, inicio y cierre de sesión) | Pruebas automatizadas de extremo a extremo sobre la versión web con Chrome sin interfaz, contra una copia temporal de la base de datos | 27/27 |
| Imágenes y créditos (cobertura, prioridad de imágenes, etiquetas ilustrativas, pantalla de créditos) | Pruebas automatizadas de extremo a extremo sobre la versión web | 72/72 |
| Portada y créditos sin sesión; Eventos y Perfil con sesión | Pruebas automatizadas de extremo a extremo sobre la versión web | 5/5 |
| Configuración de Expo | `npx expo-doctor` | 18/18 comprobaciones |
| Entorno Docker | `docker compose up --build` desde cero: carga de MySQL, API contra MySQL (lectura, registro, login, favoritos, logout) y prueba en navegador de la web contra la API; persistencia de datos tras `docker compose down` | Correcto |
| APK *release* de Android | Compilación con Gradle y verificación del APK: firma (`apksigner`), alineación (`zipalign`) y manifiesto (`aapt2`) | Correcto |
| App en un dispositivo Android físico | Prueba manual con el APK *release* conectado a la API local por Wi-Fi: instalación y apertura, registro de una cuenta, inicio de sesión, guardado de favoritos, conservación de los favoritos tras cerrar sesión y volver a entrar, y funcionamiento del mapa | Correcto |

La prueba en Android se ha hecho a mano, sin herramientas automatizadas. Las pruebas automatizadas son scripts locales (Node.js con el protocolo de depuración de Chrome) que no forman parte del repositorio. Se ejecutan siempre contra copias temporales de la base de datos para no modificar datos reales.

### Próximos pasos

- Incorporar las pruebas automatizadas al repositorio.
- Desplegar la API con HTTPS y desactivar el tráfico sin cifrar en Android.
- Firmar el APK con una clave propia de publicación.

---

## Autor

**José Diego Ramos Manzanares**
Proyecto de portfolio · Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Jos%C3%A9%20Diego%20Ramos-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/josediegoramos)
