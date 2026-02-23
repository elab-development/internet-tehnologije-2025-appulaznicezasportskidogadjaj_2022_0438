# Laravel Backend Dockerfile
FROM php:8.2-fpm-alpine

# Set working directory
WORKDIR /var/www

# Install system dependencies and build tools
RUN apk add --no-cache \
    ca-certificates \
    curl \
    git \
    mysql-client \
    nodejs \
    npm \
    zip \
    unzip

# Install build dependencies first
RUN apk add --no-cache --virtual .build-deps \
    autoconf \
    build-base \
    gcc \
    g++ \
    make \
    pkgconfig \
    $PHPIZE_DEPS \
    oniguruma-dev

# Install only compilable PHP extensions
RUN docker-php-ext-install \
    bcmath \
    mbstring \
    pdo \
    pdo_mysql && \
    apk del --no-cache .build-deps

# Install composer separately with curl
RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

# Configure PHP with increased memory limit for composer
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" && \
    echo "memory_limit=-1" >> "$PHP_INI_DIR/php.ini" && \
    echo "max_execution_time=600" >> "$PHP_INI_DIR/php.ini"

# Copy composer files first
COPY composer.json composer.lock* ./

# Install PHP dependencies with retry logic
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts 2>&1 || \
    (echo "First attempt failed, trying again..." && composer install --no-dev --no-interaction --prefer-dist --no-scripts)

# Copy application files
COPY . .

# Copy environment file before generating key
COPY .env.example .env

# Generate application key (requires app to be copied)
RUN php artisan key:generate --force

# Set permissions
RUN chown -R www-data:www-data /var/www && \
    chmod -R 755 /var/www && \
    chmod -R 775 /var/www/storage /var/www/bootstrap/cache

# Install frontend dependencies and build assets
RUN npm install && npm run build

# Create entrypoint script for migrations and optimization
RUN cat > /entrypoint.sh << 'EOF' && chmod +x /entrypoint.sh
#!/bin/sh
set -e

if [ ! -f /var/www/.env.production ]; then
    cp /var/www/.env.example /var/www/.env.production
fi

php /var/www/artisan migrate --force --no-interaction || true
php /var/www/artisan optimize:clear || true
php /var/www/artisan config:cache || true
php /var/www/artisan route:cache || true

exec php-fpm
EOF

EXPOSE 9000

ENTRYPOINT ["/entrypoint.sh"]
