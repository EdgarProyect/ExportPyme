#!/bin/bash

# Script para configurar certificados SSL - ExportPyme
# Automatiza la obtención e instalación de certificados SSL

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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

# Configuración
DOMAINS=("exportpyme.com" "api.exportpyme.com" "mobile.exportpyme.com")
SSL_DIR="nginx/ssl"
EMAIL=""

# Función para mostrar ayuda
show_help() {
    echo "Uso: $0 [OPCIÓN]"
    echo ""
    echo "Opciones:"
    echo "  -h, --help              Mostrar esta ayuda"
    echo "  -e, --email EMAIL       Email para Let's Encrypt"
    echo "  -d, --domain DOMAIN     Agregar dominio adicional"
    echo "  -s, --self-signed       Generar certificados auto-firmados (solo testing)"
    echo "  -r, --renew             Renovar certificados existentes"
    echo ""
    echo "Ejemplos:"
    echo "  $0 -e admin@exportpyme.com"
    echo "  $0 --self-signed"
    echo "  $0 --renew"
}

# Función para generar certificados auto-firmados
generate_self_signed() {
    log "Generando certificados auto-firmados..."
    
    mkdir -p "$SSL_DIR"
    
    for domain in "${DOMAINS[@]}"; do
        log "Generando certificado para $domain..."
        
        openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
            -keyout "$SSL_DIR/$domain.key" \
            -out "$SSL_DIR/$domain.crt" \
            -subj "/C=ES/ST=Madrid/L=Madrid/O=ExportPyme/CN=$domain" \
            -config <(
                echo '[dn]'
                echo 'CN='$domain
                echo '[req]'
                echo 'distinguished_name = dn'
                echo '[extensions]'
                echo 'subjectAltName=DNS:'$domain
                echo 'keyUsage=keyEncipherment,dataEncipherment'
                echo 'extendedKeyUsage=serverAuth'
            ) -extensions extensions
        
        success "Certificado auto-firmado creado para $domain"
    done
    
    # Crear certificado por defecto
    log "Generando certificado por defecto..."
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout "$SSL_DIR/default.key" \
        -out "$SSL_DIR/default.crt" \
        -subj "/C=ES/ST=Madrid/L=Madrid/O=ExportPyme/CN=default"
    
    # Establecer permisos
    chmod 600 "$SSL_DIR"/*.key
    chmod 644 "$SSL_DIR"/*.crt
    
    warning "⚠️  CERTIFICADOS AUTO-FIRMADOS GENERADOS"
    warning "Estos certificados son SOLO para testing/desarrollo"
    warning "Los navegadores mostrarán advertencias de seguridad"
    warning "Para producción, usar certificados de Let's Encrypt o comerciales"
    
    success "Certificados auto-firmados configurados correctamente"
}

# Función para obtener certificados de Let's Encrypt
get_letsencrypt_certs() {
    if [ -z "$EMAIL" ]; then
        error "Email requerido para Let's Encrypt. Usar -e EMAIL"
        exit 1
    fi
    
    log "Verificando instalación de certbot..."
    
    # Instalar certbot si no está instalado
    if ! command -v certbot &> /dev/null; then
        log "Instalando certbot..."
        
        if command -v apt-get &> /dev/null; then
            sudo apt-get update
            sudo apt-get install -y certbot
        elif command -v yum &> /dev/null; then
            sudo yum install -y certbot
        elif command -v brew &> /dev/null; then
            brew install certbot
        else
            error "No se pudo instalar certbot automáticamente"
            error "Por favor instalar certbot manualmente"
            exit 1
        fi
    fi
    
    success "Certbot disponible"
    
    # Crear directorio SSL
    mkdir -p "$SSL_DIR"
    
    # Obtener certificados para cada dominio
    for domain in "${DOMAINS[@]}"; do
        log "Obteniendo certificado Let's Encrypt para $domain..."
        
        # Verificar que el dominio apunta a este servidor
        warning "Asegúrate de que $domain apunta a la IP de este servidor"
        read -p "¿Continuar con $domain? (y/N): " -n 1 -r
        echo
        
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            # Obtener certificado
            sudo certbot certonly \
                --standalone \
                --email "$EMAIL" \
                --agree-tos \
                --no-eff-email \
                -d "$domain"
            
            # Copiar certificados al directorio del proyecto
            sudo cp "/etc/letsencrypt/live/$domain/fullchain.pem" "$SSL_DIR/$domain.crt"
            sudo cp "/etc/letsencrypt/live/$domain/privkey.pem" "$SSL_DIR/$domain.key"
            
            # Cambiar propietario
            sudo chown $USER:$USER "$SSL_DIR/$domain.crt" "$SSL_DIR/$domain.key"
            
            success "Certificado obtenido para $domain"
        else
            warning "Saltando $domain"
        fi
    done
    
    # Crear certificado por defecto (usar el primero)
    if [ -f "$SSL_DIR/${DOMAINS[0]}.crt" ]; then
        cp "$SSL_DIR/${DOMAINS[0]}.crt" "$SSL_DIR/default.crt"
        cp "$SSL_DIR/${DOMAINS[0]}.key" "$SSL_DIR/default.key"
    fi
    
    # Establecer permisos
    chmod 600 "$SSL_DIR"/*.key
    chmod 644 "$SSL_DIR"/*.crt
    
    success "Certificados Let's Encrypt configurados"
    
    # Configurar renovación automática
    setup_auto_renewal
}

# Función para configurar renovación automática
setup_auto_renewal() {
    log "Configurando renovación automática..."
    
    # Crear script de renovación
    cat > renew-certs.sh << 'EOF'
#!/bin/bash
# Script de renovación automática de certificados

certbot renew --quiet

# Copiar certificados renovados
for domain in exportpyme.com api.exportpyme.com mobile.exportpyme.com; do
    if [ -f "/etc/letsencrypt/live/$domain/fullchain.pem" ]; then
        cp "/etc/letsencrypt/live/$domain/fullchain.pem" "nginx/ssl/$domain.crt"
        cp "/etc/letsencrypt/live/$domain/privkey.pem" "nginx/ssl/$domain.key"
    fi
done

# Reiniciar nginx si está corriendo en Docker
if docker ps | grep -q nginx; then
    docker-compose -f docker-compose.prod.yml restart nginx
fi
EOF
    
    chmod +x renew-certs.sh
    
    # Agregar a crontab (renovar cada 2 meses)
    (crontab -l 2>/dev/null; echo "0 0 1 */2 * $(pwd)/renew-certs.sh") | crontab -
    
    success "Renovación automática configurada"
}

# Función para renovar certificados
renew_certificates() {
    log "Renovando certificados..."
    
    if command -v certbot &> /dev/null; then
        sudo certbot renew
        
        # Copiar certificados renovados
        for domain in "${DOMAINS[@]}"; do
            if [ -f "/etc/letsencrypt/live/$domain/fullchain.pem" ]; then
                sudo cp "/etc/letsencrypt/live/$domain/fullchain.pem" "$SSL_DIR/$domain.crt"
                sudo cp "/etc/letsencrypt/live/$domain/privkey.pem" "$SSL_DIR/$domain.key"
                sudo chown $USER:$USER "$SSL_DIR/$domain.crt" "$SSL_DIR/$domain.key"
                success "Certificado renovado para $domain"
            fi
        done
        
        # Reiniciar nginx si está corriendo
        if docker ps | grep -q nginx; then
            docker-compose -f docker-compose.prod.yml restart nginx
            success "Nginx reiniciado"
        fi
    else
        error "Certbot no está instalado"
        exit 1
    fi
}

# Función para verificar certificados
verify_certificates() {
    log "Verificando certificados..."
    
    for domain in "${DOMAINS[@]}"; do
        if [ -f "$SSL_DIR/$domain.crt" ] && [ -f "$SSL_DIR/$domain.key" ]; then
            log "Verificando $domain..."
            
            # Verificar validez del certificado
            if openssl x509 -in "$SSL_DIR/$domain.crt" -noout -checkend 86400; then
                success "$domain: Certificado válido"
            else
                warning "$domain: Certificado expira pronto o es inválido"
            fi
            
            # Verificar que la clave coincide
            cert_hash=$(openssl x509 -noout -modulus -in "$SSL_DIR/$domain.crt" | openssl md5)
            key_hash=$(openssl rsa -noout -modulus -in "$SSL_DIR/$domain.key" | openssl md5)
            
            if [ "$cert_hash" = "$key_hash" ]; then
                success "$domain: Clave privada coincide"
            else
                error "$domain: Clave privada NO coincide"
            fi
        else
            warning "$domain: Certificados no encontrados"
        fi
    done
}

# Procesar argumentos
while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--help)
            show_help
            exit 0
            ;;
        -e|--email)
            EMAIL="$2"
            shift 2
            ;;
        -d|--domain)
            DOMAINS+=("$2")
            shift 2
            ;;
        -s|--self-signed)
            generate_self_signed
            exit 0
            ;;
        -r|--renew)
            renew_certificates
            exit 0
            ;;
        -v|--verify)
            verify_certificates
            exit 0
            ;;
        *)
            error "Opción desconocida: $1"
            show_help
            exit 1
            ;;
    esac
done

# Si no se especificaron opciones, mostrar menú interactivo
if [ $# -eq 0 ]; then
    echo "=== Configuración de SSL para ExportPyme ==="
    echo ""
    echo "1) Generar certificados auto-firmados (testing)"
    echo "2) Obtener certificados Let's Encrypt (producción)"
    echo "3) Renovar certificados existentes"
    echo "4) Verificar certificados"
    echo "5) Salir"
    echo ""
    read -p "Seleccionar opción [1-5]: " choice
    
    case $choice in
        1)
            generate_self_signed
            ;;
        2)
            read -p "Ingresa tu email para Let's Encrypt: " EMAIL
            if [ -n "$EMAIL" ]; then
                get_letsencrypt_certs
            else
                error "Email requerido"
                exit 1
            fi
            ;;
        3)
            renew_certificates
            ;;
        4)
            verify_certificates
            ;;
        5)
            exit 0
            ;;
        *)
            error "Opción inválida"
            exit 1
            ;;
    esac
fi