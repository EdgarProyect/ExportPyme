# Guía de Despliegue - ExportPyme

Esta guía detalla cómo desplegar ExportPyme en producción con Docker, Nginx y HTTPS.

## 📋 Requisitos Previos

### Sistema
- Ubuntu 20.04+ / CentOS 8+ / Debian 11+
- Docker 20.10+
- Docker Compose 2.0+
- Git
- Al menos 4GB RAM y 20GB espacio en disco

### Dominios
- Dominio principal: `exportpyme.com`
- API: `api.exportpyme.com`
- Mobile: `mobile.exportpyme.com`

### Puertos
- 80 (HTTP - redirige a HTTPS)
- 443 (HTTPS)
- 22 (SSH)

## 🚀 Instalación Rápida

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/ExportPyme.git
cd ExportPyme
```

### 2. Configurar variables de entorno
```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar variables de producción
nano .env
```

### 3. Configurar SSL
```bash
# Opción A: Certificados Let's Encrypt (recomendado)
chmod +x scripts/setup-ssl.sh
./scripts/setup-ssl.sh -e tu-email@dominio.com

# Opción B: Certificados auto-firmados (solo testing)
./scripts/setup-ssl.sh --self-signed
```

### 4. Desplegar en producción
```bash
chmod +x scripts/deploy-prod.sh
./scripts/deploy-prod.sh
```

## 📁 Estructura del Proyecto

```
ExportPyme/
├── backend/                 # API FastAPI
├── frontend/               # React.js
├── mobile/                 # React Native/Expo
├── nginx/                  # Configuración Nginx
│   ├── nginx.conf         # Configuración principal
│   ├── conf.d/            # Configuraciones adicionales
│   └── ssl/               # Certificados SSL
├── scripts/               # Scripts de despliegue
├── docker-compose.dev.yml # Desarrollo
├── docker-compose.prod.yml # Producción
└── .env.example           # Variables de entorno
```

## 🔧 Configuración Detallada

### Variables de Entorno (.env)

```bash
# Base de datos
POSTGRES_DB=exportpyme_db
POSTGRES_USER=exportpyme
POSTGRES_PASSWORD=tu_password_seguro
POSTGRES_HOST=db
POSTGRES_PORT=5432

# Backend
SECRET_KEY=tu_secret_key_muy_seguro
DEBUG=false
ALLOWED_HOSTS=exportpyme.com,api.exportpyme.com
CORS_ORIGINS=https://exportpyme.com,https://mobile.exportpyme.com

# URLs
FRONTEND_URL=https://exportpyme.com
BACKEND_URL=https://api.exportpyme.com
MOBILE_URL=https://mobile.exportpyme.com

# Email (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASSWORD=tu-password-app

# Otros
ENVIRONMENT=production
```

### Configuración de Dominios

Asegúrate de que tus dominios apunten a la IP del servidor:

```bash
# Registros DNS tipo A
exportpyme.com      -> IP_DEL_SERVIDOR
api.exportpyme.com  -> IP_DEL_SERVIDOR
mobile.exportpyme.com -> IP_DEL_SERVIDOR
```

## 🔒 Configuración SSL

### Let's Encrypt (Recomendado)

```bash
# Configurar certificados automáticamente
./scripts/setup-ssl.sh -e admin@exportpyme.com

# Verificar certificados
./scripts/setup-ssl.sh --verify

# Renovar certificados
./scripts/setup-ssl.sh --renew
```

### Certificados Comerciales

1. Comprar certificados SSL
2. Colocar archivos en `nginx/ssl/`:
   - `exportpyme.com.crt` y `exportpyme.com.key`
   - `api.exportpyme.com.crt` y `api.exportpyme.com.key`
   - `mobile.exportpyme.com.crt` y `mobile.exportpyme.com.key`

## 🐳 Docker Compose

### Desarrollo
```bash
# Iniciar servicios de desarrollo
docker-compose -f docker-compose.dev.yml up -d

# Ver logs
docker-compose -f docker-compose.dev.yml logs -f
```

### Producción
```bash
# Iniciar servicios de producción
docker-compose -f docker-compose.prod.yml up -d

# Ver estado
docker-compose -f docker-compose.prod.yml ps

# Ver logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 🔍 Monitoreo y Mantenimiento

### Health Checks

```bash
# Verificar estado de servicios
curl -f https://api.exportpyme.com/health
curl -f https://exportpyme.com
curl -f https://mobile.exportpyme.com

# Ver logs de Nginx
docker-compose -f docker-compose.prod.yml logs nginx

# Ver logs de la aplicación
docker-compose -f docker-compose.prod.yml logs backend
```

### Backup de Base de Datos

```bash
# Crear backup
docker exec exportpyme-db-prod pg_dump -U exportpyme exportpyme_db > backup_$(date +%Y%m%d).sql

# Restaurar backup
docker exec -i exportpyme-db-prod psql -U exportpyme exportpyme_db < backup_20231201.sql
```

### Logs

Los logs se almacenan en:
- `logs/nginx/` - Logs de Nginx
- `docker-compose logs` - Logs de aplicaciones

### Actualizaciones

```bash
# Actualizar código
git pull origin main

# Reconstruir y desplegar
./scripts/deploy-prod.sh
```

## 🛡️ Seguridad

### Firewall (UFW)
```bash
# Configurar firewall básico
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### Fail2Ban
```bash
# Instalar fail2ban
sudo apt install fail2ban

# Configurar para Nginx
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### Actualizaciones del Sistema
```bash
# Mantener sistema actualizado
sudo apt update && sudo apt upgrade -y

# Configurar actualizaciones automáticas
sudo apt install unattended-upgrades
sudo dpkg-reconfigure unattended-upgrades
```

## 🚨 Solución de Problemas

### Servicios no inician
```bash
# Ver logs detallados
docker-compose -f docker-compose.prod.yml logs

# Verificar configuración
docker-compose -f docker-compose.prod.yml config

# Reiniciar servicios
docker-compose -f docker-compose.prod.yml restart
```

### Problemas SSL
```bash
# Verificar certificados
openssl x509 -in nginx/ssl/exportpyme.com.crt -text -noout

# Probar conexión SSL
openssl s_client -connect exportpyme.com:443

# Renovar certificados
./scripts/setup-ssl.sh --renew
```

### Base de datos
```bash
# Conectar a la base de datos
docker exec -it exportpyme-db-prod psql -U exportpyme exportpyme_db

# Ver conexiones activas
docker exec exportpyme-db-prod psql -U exportpyme -c "SELECT * FROM pg_stat_activity;"
```

### Performance
```bash
# Ver uso de recursos
docker stats

# Ver logs de performance
docker-compose -f docker-compose.prod.yml logs nginx | grep "request_time"
```

## 📊 Métricas y Monitoreo

### Monitoreo Básico
El script `deploy-prod.sh` puede configurar monitoreo básico con cron jobs.

### Métricas Avanzadas (Opcional)
Para monitoreo avanzado, considera integrar:
- Prometheus + Grafana
- ELK Stack (Elasticsearch, Logstash, Kibana)
- New Relic o Datadog

## 🔄 CI/CD (Opcional)

### GitHub Actions
Crear `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.KEY }}
        script: |
          cd /path/to/ExportPyme
          git pull origin main
          ./scripts/deploy-prod.sh
```

## 📞 Soporte

Para problemas o preguntas:
1. Revisar logs: `docker-compose -f docker-compose.prod.yml logs`
2. Verificar configuración: `docker-compose -f docker-compose.prod.yml config`
3. Consultar documentación de cada servicio
4. Crear issue en el repositorio

## 📝 Checklist de Despliegue

- [ ] Servidor configurado con Docker y Docker Compose
- [ ] Dominios apuntando al servidor
- [ ] Variables de entorno configuradas
- [ ] Certificados SSL instalados
- [ ] Firewall configurado
- [ ] Backup de base de datos configurado
- [ ] Monitoreo básico activado
- [ ] Health checks funcionando
- [ ] Logs configurados
- [ ] Documentación actualizada

---

**¡Despliegue completado!** 🎉

Accede a tu aplicación en:
- **Frontend**: https://exportpyme.com
- **API**: https://api.exportpyme.com
- **Mobile**: https://mobile.exportpyme.com
- **Documentación API**: https://api.exportpyme.com/docs