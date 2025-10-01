# Guía de Despliegue - ExportPyme

## 🚀 Opciones de Despliegue

### 1. Despliegue en cPanel (Recomendado para hosting compartido)
### 2. Despliegue con Docker
### 3. Despliegue en VPS/Servidor Dedicado

---

## 📦 Despliegue en cPanel

### Prerrequisitos
- Hosting con soporte para Python 3.8+
- Node.js disponible
- PostgreSQL o MySQL
- Acceso a cPanel

### Paso 1: Preparación Local

#### Windows
```bash
deploy.bat
```

#### Linux/Mac
```bash
chmod +x deploy.sh
./deploy.sh
```

Este script:
1. Instala dependencias del frontend
2. Construye la aplicación React
3. Prepara el backend
4. Crea la estructura de carpetas `dist/`
5. Copia todos los archivos necesarios

### Paso 2: Configuración de Variables de Entorno

Crea un archivo `.env` en el directorio raíz de tu hosting:

```env
# Base de datos
DATABASE_URL=postgresql://username:password@localhost/database_name

# JWT
SECRET_KEY=your-super-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
ALLOWED_ORIGINS=["https://yourdomain.com", "https://www.yourdomain.com"]

# Aplicación
DEBUG=False
ENVIRONMENT=production
```

### Paso 3: Subida de Archivos

1. Comprime el contenido de la carpeta `dist/`
2. Sube el archivo comprimido a tu cPanel
3. Extrae los archivos en el directorio público (`public_html/`)

### Paso 4: Configuración del Servidor

#### Archivo .htaccess (para Apache)
```apache
RewriteEngine On

# Redirigir API calls al backend
RewriteRule ^api/(.*)$ /backend/app/main.py/$1 [QSA,L]

# Servir archivos estáticos del frontend
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

# Configuración de CORS
Header always set Access-Control-Allow-Origin "*"
Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
Header always set Access-Control-Allow-Headers "Content-Type, Authorization"
```

### Paso 5: Configuración de Python

Si tu hosting usa cPanel con Python:

1. Ve a "Python App" en cPanel
2. Crea una nueva aplicación Python
3. Selecciona Python 3.8+
4. Establece el directorio de la aplicación: `/backend`
5. Archivo de inicio: `app/main.py`

### Paso 6: Base de Datos

1. Crea una base de datos PostgreSQL/MySQL en cPanel
2. Actualiza la `DATABASE_URL` en tu archivo `.env`
3. Ejecuta las migraciones:
```bash
cd backend
alembic upgrade head
```

---

## 🐳 Despliegue con Docker

### Desarrollo
```bash
docker-compose up -d
```

### Producción

#### docker-compose.prod.yml
```yaml
version: '3.8'

services:
  backend:
    build: 
      context: ./backend
      dockerfile: Dockerfile.prod
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/exportpyme
      - SECRET_KEY=${SECRET_KEY}
    depends_on:
      - db
    ports:
      - "8000:8000"

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"
    depends_on:
      - backend

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: exportpyme
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

#### Dockerfile.prod (Backend)
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Dockerfile.prod (Frontend)
```dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Comandos de Producción
```bash
# Construir y ejecutar
docker-compose -f docker-compose.prod.yml up -d --build

# Ver logs
docker-compose -f docker-compose.prod.yml logs -f

# Parar servicios
docker-compose -f docker-compose.prod.yml down
```

---

## 🖥️ Despliegue en VPS/Servidor Dedicado

### Prerrequisitos
- Ubuntu 20.04+ / CentOS 8+
- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- Nginx
- Certbot (para SSL)

### Paso 1: Configuración del Servidor

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependencias
sudo apt install python3 python3-pip python3-venv nodejs npm postgresql postgresql-contrib nginx certbot python3-certbot-nginx -y

# Configurar PostgreSQL
sudo -u postgres createuser --interactive
sudo -u postgres createdb exportpyme
```

### Paso 2: Configuración de la Aplicación

```bash
# Clonar repositorio
git clone <your-repo-url> /var/www/exportpyme
cd /var/www/exportpyme

# Backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
npm run build

# Mobile (opcional, para generar build web)
cd ../mobile
npm install
expo build:web
```

### Paso 3: Configuración de Nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend
    location / {
        root /var/www/exportpyme/frontend/build;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Static files
    location /static/ {
        alias /var/www/exportpyme/backend/static/;
    }
}
```

### Paso 4: Configuración de Systemd

#### /etc/systemd/system/exportpyme-backend.service
```ini
[Unit]
Description=ExportPyme FastAPI Backend
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/exportpyme/backend
Environment=PATH=/var/www/exportpyme/backend/venv/bin
EnvironmentFile=/var/www/exportpyme/.env
ExecStart=/var/www/exportpyme/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

### Paso 5: SSL con Let's Encrypt

```bash
# Obtener certificado SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Renovación automática
sudo crontab -e
# Agregar: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Paso 6: Iniciar Servicios

```bash
# Habilitar y iniciar servicios
sudo systemctl enable exportpyme-backend
sudo systemctl start exportpyme-backend
sudo systemctl enable nginx
sudo systemctl restart nginx

# Verificar estado
sudo systemctl status exportpyme-backend
sudo systemctl status nginx
```

---

## 📱 Despliegue de la App Móvil

### Expo Application Services (EAS)

#### Configuración
```bash
cd mobile
npm install -g @expo/cli
expo install

# Configurar EAS
eas build:configure
```

#### eas.json
```json
{
  "cli": {
    "version": ">= 3.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  },
  "submit": {
    "production": {}
  }
}
```

#### Builds
```bash
# Build para desarrollo
eas build --platform android --profile development

# Build para producción
eas build --platform all --profile production

# Subir a stores
eas submit --platform android
eas submit --platform ios
```

---

## 🔧 Configuraciones Adicionales

### Monitoreo y Logs

#### PM2 (Alternativa a systemd)
```bash
npm install -g pm2

# Configurar PM2
pm2 start /var/www/exportpyme/backend/venv/bin/uvicorn --name "exportpyme-backend" -- app.main:app --host 127.0.0.1 --port 8000

# Guardar configuración
pm2 save
pm2 startup
```

#### Logs
```bash
# Ver logs del backend
sudo journalctl -u exportpyme-backend -f

# Logs de Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Backup y Mantenimiento

#### Script de Backup
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/exportpyme"

# Crear directorio de backup
mkdir -p $BACKUP_DIR

# Backup de base de datos
pg_dump exportpyme > $BACKUP_DIR/db_backup_$DATE.sql

# Backup de archivos
tar -czf $BACKUP_DIR/files_backup_$DATE.tar.gz /var/www/exportpyme

# Limpiar backups antiguos (más de 7 días)
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

#### Cron para Backup Automático
```bash
# Ejecutar backup diario a las 2 AM
0 2 * * * /path/to/backup.sh
```

---

## 🚨 Troubleshooting

### Problemas Comunes

#### Error de Conexión a Base de Datos
```bash
# Verificar estado de PostgreSQL
sudo systemctl status postgresql

# Verificar conexión
psql -h localhost -U username -d exportpyme
```

#### Error 502 Bad Gateway
```bash
# Verificar backend
sudo systemctl status exportpyme-backend

# Verificar logs
sudo journalctl -u exportpyme-backend -n 50
```

#### Problemas de CORS
- Verificar configuración de `ALLOWED_ORIGINS` en `.env`
- Revisar configuración de Nginx
- Comprobar headers en respuestas

### Comandos Útiles

```bash
# Reiniciar servicios
sudo systemctl restart exportpyme-backend nginx

# Ver uso de recursos
htop
df -h
free -h

# Verificar puertos
netstat -tlnp | grep :8000
netstat -tlnp | grep :80
```

---

## 📊 Métricas y Monitoreo

### Configuración de Prometheus + Grafana (Opcional)

#### docker-compose.monitoring.yml
```yaml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana-data:/var/lib/grafana

volumes:
  grafana-data:
```

Esta guía cubre los métodos más comunes de despliegue para ExportPyme. Elige el que mejor se adapte a tu infraestructura y necesidades.