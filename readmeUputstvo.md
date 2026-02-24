# Sportski Dogadjaji - Docker Podešavanje

## Preduslovi
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instaliran i pokrenut
- [Git](https://git-scm.com/) instaliran

---

## Prvo Podešavanje

### 1. Klonirajte repozitorijum
```
git clone <repository-url>
cd internet-tehnologije-2025-appulaznicezasportskidogadjaj_2022_0438
```

### 2. Kreirajte .env file
```
cp .env.example .env
```

### 3. konfiguracija `.env` filea
Setujte sledece vrednosti
```
DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=dogadjajiapi
DB_USERNAME=root
DB_PASSWORD=
L5_SWAGGER_CONST_HOST=http://localhost
```

### 4. Pokrenite sve kontejnere
```
docker compose up -d
```

### 5. Instalirajte PHP zavisnosti
```
docker compose exec app composer install
```

### 6. Generišite app ključ
```
docker compose exec app php artisan key:generate
```

### 7. Pokrenite migracije baze podataka
```
docker compose exec app php artisan migrate
```

### 8. Seed-ujte bazu podataka
```
docker compose exec app php artisan db:seed
```

### 9. Generišite Swagger API dokumentaciju
```
docker compose exec app php artisan l5-swagger:generate
```

## Zaustavljanje Aplikacije

```
docker compose down
```

## URL-ovi (takodje dostupni preko docker app)


 Frontend        http://localhost:3000            
 Backend API     http://localhost/api             
 Swagger UI      http://localhost/api/documentation 
 MySQL           localhost:3306                   
 Redis           localhost:6379                   


### Prikaz aktivnih kontejnera
```
docker compose ps
```

### Prikaz logova
```
docker compose logs app
docker compose logs nginx
docker compose logs db
```

### Čišćenje Laravel kes memorije u slucaju greske tokom kreiranja baze podataka
```
docker compose exec app php artisan config:clear
docker compose exec app php artisan cache:clear
docker compose exec app php artisan route:clear
```
