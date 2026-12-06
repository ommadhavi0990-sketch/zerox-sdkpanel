FROM php:8.3-apache

RUN docker-php-ext-install mysqli \
 && a2enmod rewrite headers \
 && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
 && echo "ServerName localhost" > /etc/apache2/conf-available/servername.conf \
 && a2enconf servername

# Render gives the port in $PORT (default 10000)
ENV PORT=10000
RUN sed -ri 's/Listen 80/Listen ${PORT}/' /etc/apache2/ports.conf \
 && sed -ri 's/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/' /etc/apache2/sites-available/000-default.conf

# panel dates (expiry) are IST everywhere
RUN echo "date.timezone=Asia/Kolkata" > "$PHP_INI_DIR/conf.d/zz-timezone.ini"

COPY . /var/www/html/
RUN chown -R www-data:www-data /var/www/html

EXPOSE 10000
