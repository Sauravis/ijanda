# API de iJanda (PHP 8.4 + Slim 4) para desarrollo con Docker Compose.

# Dependencias de Composer, exactamente las de composer.lock.
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --prefer-dist --no-scripts --optimize-autoloader

FROM php:8.4-cli-alpine
RUN docker-php-ext-install pdo_mysql
WORKDIR /app
COPY --from=vendor /app/vendor ./vendor
COPY public ./public
COPY src ./src
EXPOSE 8000
# Servidor integrado de PHP: el mismo que en desarrollo local (README).
CMD ["php", "-S", "0.0.0.0:8000", "-t", "public"]
