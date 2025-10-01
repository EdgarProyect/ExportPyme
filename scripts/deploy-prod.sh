#!/bin/bash

# Script de despliegue para producción - ExportPyme
# Este script automatiza el despliegue seguro en producción

set -e  # Salir si cualquier comando falla

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para logging
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.prod.yml" ]; then
    error "docker-compose.prod.yml no encontrado. Ejecutar desde el directorio raíz del proyecto."
    exit 1
fi

# Verificar que existe el archivo .env
if [ ! -f ".env" ]; then
    error "Archivo .env no encontrado. Crear uno basado en .env.example"
    exit 1
fi

# Verificar certificados SSL
if [ ! -d "nginx/ssl" ] || [ ! -f "nginx/ssl/exportpyme.com.crt" ]; then
    warning "Certificados SSL no encontrados en nginx/ssl/"
    warning "El despliegue continuará pero HTTPS no funcionará correctamente"
    read -p "¿Continuar de todos modos? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

log "Iniciando despliegue de producción..."

# 1. Backup de la base de datos si existe
if docker ps | grep -q "exportpyme-db-prod"; then
    log "Creando backup de la base de datos..."
    mkdir -p backups
    docker exec exportpyme-db-prod pg_dump -U ${POSTGRES_USER:-exportpyme} ${POSTGRES_DB:-exportpyme_db} > "backups/backup_$(date +%Y%m%d_%H%M%S).sql"
    success "Backup creado en backups/"
fi

# 2. Detener servicios existentes
log "Deteniendo servicios existentes..."
docker-compose -f docker-compose.prod.yml down

# 3. Limpiar imágenes antiguas (opcional)
read -p "¿Limpiar imágenes Docker antiguas? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    log "Limpiando imágenes antiguas..."
    docker system prune -f
    docker image prune -f
fi

# 4. Construir nuevas imágenes
log "Construyendo imágenes de producción..."
docker-compose -f docker-compose.prod.yml build --no-cache

# 5. Verificar que las imágenes se construyeron correctamente
log "Verificando imágenes construidas..."
if ! docker images | grep -q "exportpyme"; then
    error "Error al construir las imágenes"
    exit 1
fi

# 6. Iniciar servicios
log "Iniciando servicios de producción..."
docker-compose -f docker-compose.prod.yml up -d

# 7. Esperar a que los servicios estén listos
log "Esperando a que los servicios estén listos..."
sleep 30

# 8. Verificar que todos los servicios están corriendo
log "Verificando estado de los servicios..."
if ! docker-compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    error "Algunos servicios no están corriendo correctamente"
    docker-compose -f docker-compose.prod.yml logs
    exit 1
fi

# 9. Ejecutar health checks
log "Ejecutando health checks..."

# Check backend
if curl -f -s http://localhost:8000/health > /dev/null; then
    success "Backend: OK"
else
    warning "Backend: No responde en el health check"
fi

# Check frontend
if curl -f -s http://localhost:3000 > /dev/null; then
    success "Frontend: OK"
else
    warning "Frontend: No responde"
fi

# Check mobile
if curl -f -s http://localhost:19006 > /dev/null; then
    success "Mobile: OK"
else
    warning "Mobile: No responde"
fi

# Check nginx (si está configurado)
if docker ps | grep -q "nginx"; then
    if curl -f -s http://localhost/health > /dev/null; then
        success "Nginx: OK"
    else
        warning "Nginx: No responde en el health check"
    fi
fi

# 10. Mostrar logs recientes
log "Logs recientes de los servicios:"
docker-compose -f docker-compose.prod.yml logs --tail=20

# 11. Mostrar estado final
log "Estado final de los servicios:"
docker-compose -f docker-compose.prod.yml ps

success "¡Despliegue completado!"

echo ""
echo "=== INFORMACIÓN POST-DESPLIEGUE ==="
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:8000"
echo "Mobile: http://localhost:19006"
echo "Documentación API: http://localhost:8000/docs"
echo ""
echo "Para ver logs en tiempo real:"
echo "docker-compose -f docker-compose.prod.yml logs -f"
echo ""
echo "Para detener todos los servicios:"
echo "docker-compose -f docker-compose.prod.yml down"
echo ""

# 12. Configurar monitoreo básico (opcional)
read -p "¿Configurar monitoreo básico con cron? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    log "Configurando monitoreo básico..."
    
    # Crear script de monitoreo
    cat > monitor.sh << 'EOF'
#!/bin/bash
# Script de monitoreo básico para ExportPyme

# Verificar que todos los contenedores están corriendo
if ! docker-compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    echo "$(date): Algunos servicios no están corriendo" >> monitor.log
    # Aquí podrías enviar una notificación por email o Slack
fi

# Verificar espacio en disco
DISK_USAGE=$(df / | tail -1 | awk '{print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "$(date): Espacio en disco bajo: ${DISK_USAGE}%" >> monitor.log
fi

# Verificar memoria
MEM_USAGE=$(free | grep Mem | awk '{printf("%.0f", $3/$2 * 100.0)}')
if [ $MEM_USAGE -gt 90 ]; then
    echo "$(date): Uso de memoria alto: ${MEM_USAGE}%" >> monitor.log
fi
EOF

    chmod +x monitor.sh
    
    # Agregar a crontab (ejecutar cada 5 minutos)
    (crontab -l 2>/dev/null; echo "*/5 * * * * $(pwd)/monitor.sh") | crontab -
    
    success "Monitoreo configurado. Logs en monitor.log"
fi

success "¡Despliegue de producción completado exitosamente!"