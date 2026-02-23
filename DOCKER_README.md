# Docker Setup Guide

This application is fully dockerized with Docker and Docker Compose. The setup includes the Laravel backend, React frontend, MySQL database, Redis cache, and Nginx web server.

## Requirements

- Docker 20.10+
- Docker Compose 2.0+

## Project Structure

```
├── Dockerfile              # Laravel backend image
├── Dockerfile.frontend     # React frontend image
├── docker-compose.yml      # Main orchestration file
├── docker-compose.override.yml # Development overrides
├── .dockerignore          # Files to exclude from builds
└── docker/                # Configuration files
    ├── nginx.conf         # Nginx main config
    ├── default.conf       # Nginx Laravel config
    └── mysql.cnf          # MySQL configuration
```

## Services

### App (Laravel Backend)
- **Container**: `app-backend`
- **Port**: 9000 (PHP-FPM)
- **Image**: Built from `Dockerfile`
- **Environment**: PHP 8.2 with Laravel 12

### Nginx (Web Server)
- **Container**: `app-nginx`
- **Ports**: 80 (HTTP), 443 (HTTPS ready)
- **Health Check**: Enabled

### Frontend (React)
- **Container**: `app-frontend`
- **Port**: 3000
- **Image**: Built from `Dockerfile.frontend`
- **Build Tool**: Vite

### Database (MySQL)
- **Container**: `app-db`
- **Version**: MySQL 8.0
- **Port**: 3306
- **Database**: `dogadjajiapi`
- **User**: `dogadjaji_user`
- **Volume**: `db_data` (persistent)

### Cache (Redis)
- **Container**: `app-redis`
- **Version**: Redis 7
- **Port**: 6379
- **Volume**: `redis_data` (persistent)

## Quick Start

### 1. Start the Application

```bash
docker-compose up -d
```

This will:
- Build the Laravel and React images
- Start all services
- Run migrations automatically
- Compile frontend assets

### 2. Verify Services

```bash
docker-compose ps
```

All services should show status `Up`.

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **API/Backend**: http://localhost
- **Database**: localhost:3306

### 4. Verify Installation

```bash
# Check Laravel logs
docker-compose logs app

# Check Nginx logs
docker-compose logs nginx

# Check Frontend logs
docker-compose logs frontend
```

## Common Commands

### Start all services
```bash
docker-compose up -d
```

### Stop all services
```bash
docker-compose down
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f nginx
docker-compose logs -f frontend
docker-compose logs -f db
docker-compose logs -f redis
```

### Run artisan commands
```bash
docker-compose exec app php artisan {command}
```

Examples:
```bash
# Run migrations
docker-compose exec app php artisan migrate

# Seed database
docker-compose exec app php artisan db:seed

# Cache config
docker-compose exec app php artisan config:cache

# Run queue worker
docker-compose exec app php artisan queue:work
```

### Run npm commands
```bash
# On frontend service
docker-compose exec frontend npm {command}

# Or on app service
docker-compose exec app npm {command}
```

### Access database
```bash
docker-compose exec db mysql -u dogadjaji_user -p dogadjajiapi
# Password: dogadjaji_password
```

### Access Redis CLI
```bash
docker-compose exec redis redis-cli
```

### View database contents
```bash
docker-compose exec db mysql -u dogadjaji_user -pdogadjaji_password dogadjajiapi -e "SHOW TABLES;"
```

### Rebuild images
```bash
docker-compose up -d --build
```

### Remove everything (volumes included)
```bash
docker-compose down -v
```

## Development vs Production

### Development Mode

The `docker-compose.override.yml` file is automatically loaded and provides:
- Environment set to `local` with debug enabled
- Volume mounts for live code changes
- Frontend dev server running on port 5173
- Database accessible from host

### Production Mode

To run in production mode (without overrides):

```bash
docker-compose -f docker-compose.yml up -d
```

Or rename/delete `docker-compose.override.yml`.

## Database Management

### Create a backup
```bash
docker-compose exec db mysqldump -u dogadjaji_user -pdogadjaji_password dogadjajiapi > backup.sql
```

### Restore from backup
```bash
docker-compose exec -T db mysql -u dogadjaji_user -pdogadjaji_password dogadjajiapi < backup.sql
```

### Reset database
```bash
docker-compose down -v
docker-compose up -d
```

## Networking

All services communicate through the `app-network` bridge network:
- Backend service name: `app`
- Frontend service name: `frontend`
- Database service name: `db`
- Cache service name: `redis`
- Nginx service name: `nginx`

## Environment Variables

### App Service
```
DB_HOST=db
DB_PORT=3306
DB_DATABASE=dogadjajiapi
DB_USERNAME=dogadjaji_user
DB_PASSWORD=dogadjaji_password
CACHE_DRIVER=redis
SESSION_DRIVER=cookie
```

### Database Service
```
MYSQL_DATABASE=dogadjajiapi
MYSQL_USER=dogadjaji_user
MYSQL_PASSWORD=dogadjaji_password
MYSQL_ROOT_PASSWORD=root_password
```

### Edit for different configurations
Create a `.env.docker` file and source it in docker-compose override.

## Troubleshooting

### Port conflicts
If port 80 or 3000 is already in use:

1. Edit `docker-compose.yml` or `docker-compose.override.yml`
2. Change port mappings (e.g., `8080:80`)
3. Restart services

### Database won't connect
```bash
# Check if MySQL is running
docker-compose ps db

# Check logs
docker-compose logs db

# Verify environment variables
docker-compose exec app env | grep DB_
```

### Frontend won't build
```bash
# Clear node_modules and rebuild
docker-compose exec frontend rm -rf node_modules
docker-compose up -d --build frontend
```

### Permission issues
```bash
# Fix Laravel permissions
docker-compose exec app chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache
docker-compose exec app chmod -R 775 /var/www/storage /var/www/bootstrap/cache
```

### Memory issues
Increase Docker resources in Docker Desktop settings or add to `docker-compose.yml`:

```yaml
services:
  app:
    mem_limit: 1g
```

## Performance Tips

1. **Use named volumes** instead of host mounts for databases
2. **Enable BuildKit**: `DOCKER_BUILDKIT=1 docker-compose build`
3. **Use `.dockerignore`** properly to reduce image sizes
4. **Limit log output**: Add `logging` configuration to services
5. **Use `depends_on`** with health checks for proper startup order

## Security Notes

- Change default MySQL password in production
- Use strong APP_KEY in `.env`
- Don't commit `.env` files with sensitive data
- Use Docker secrets in production Swarm/Kubernetes
- Run containers as non-root user (already configured)

## Next Steps

1. Verify all services are running: `docker-compose ps`
2. Check logs for errors: `docker-compose logs`
3. Run migrations: `docker-compose exec app php artisan migrate`
4. Test API endpoints: `curl http://localhost/api`
5. Visit frontend: Open browser to http://localhost:3000

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Laravel Docker](https://laravel.com/docs/deployment#server-requirements)
- [Nginx Configuration](https://nginx.org/en/docs/)

## Support

For issues or questions, check logs first:
```bash
docker-compose logs -f [service-name]
```

Common service names: `app`, `nginx`, `frontend`, `db`, `redis`
