# Certificados SSL para ExportPyme

Esta carpeta debe contener los certificados SSL para los dominios de producción.

## Archivos requeridos:

### Dominio principal (exportpyme.com)
- `exportpyme.com.crt` - Certificado SSL
- `exportpyme.com.key` - Clave privada

### API (api.exportpyme.com)
- `api.exportpyme.com.crt` - Certificado SSL
- `api.exportpyme.com.key` - Clave privada

### Mobile (mobile.exportpyme.com)
- `mobile.exportpyme.com.crt` - Certificado SSL
- `mobile.exportpyme.com.key` - Clave privada

### Certificado por defecto
- `default.crt` - Certificado SSL por defecto
- `default.key` - Clave privada por defecto

## Obtener certificados SSL

### Opción 1: Let's Encrypt (Gratuito)
```bash
# Instalar certbot
sudo apt-get update
sudo apt-get install certbot

# Obtener certificados
sudo certbot certonly --standalone -d exportpyme.com -d www.exportpyme.com
sudo certbot certonly --standalone -d api.exportpyme.com
sudo certbot certonly --standalone -d mobile.exportpyme.com

# Copiar certificados a esta carpeta
sudo cp /etc/letsencrypt/live/exportpyme.com/fullchain.pem ./exportpyme.com.crt
sudo cp /etc/letsencrypt/live/exportpyme.com/privkey.pem ./exportpyme.com.key

sudo cp /etc/letsencrypt/live/api.exportpyme.com/fullchain.pem ./api.exportpyme.com.crt
sudo cp /etc/letsencrypt/live/api.exportpyme.com/privkey.pem ./api.exportpyme.com.key

sudo cp /etc/letsencrypt/live/mobile.exportpyme.com/fullchain.pem ./mobile.exportpyme.com.crt
sudo cp /etc/letsencrypt/live/mobile.exportpyme.com/privkey.pem ./mobile.exportpyme.com.key
```

### Opción 2: Certificados comerciales
1. Comprar certificados SSL de un proveedor confiable
2. Descargar los archivos .crt y .key
3. Colocarlos en esta carpeta con los nombres correctos

### Opción 3: Certificados auto-firmados (solo para testing)
```bash
# Generar certificados auto-firmados (NO usar en producción)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout exportpyme.com.key \
  -out exportpyme.com.crt \
  -subj "/C=ES/ST=Madrid/L=Madrid/O=ExportPyme/CN=exportpyme.com"

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout api.exportpyme.com.key \
  -out api.exportpyme.com.crt \
  -subj "/C=ES/ST=Madrid/L=Madrid/O=ExportPyme/CN=api.exportpyme.com"

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout mobile.exportpyme.com.key \
  -out mobile.exportpyme.com.crt \
  -subj "/C=ES/ST=Madrid/L=Madrid/O=ExportPyme/CN=mobile.exportpyme.com"

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout default.key \
  -out default.crt \
  -subj "/C=ES/ST=Madrid/L=Madrid/O=ExportPyme/CN=default"
```

## Renovación automática (Let's Encrypt)

Crear un cron job para renovar automáticamente:

```bash
# Editar crontab
sudo crontab -e

# Agregar línea para renovar cada 2 meses
0 0 1 */2 * certbot renew --quiet && docker-compose -f /path/to/docker-compose.prod.yml restart nginx
```

## Permisos

Los archivos de certificados deben tener permisos restrictivos:

```bash
chmod 600 *.key
chmod 644 *.crt
chown root:root *
```

## Verificación

Para verificar que los certificados son válidos:

```bash
# Verificar certificado
openssl x509 -in exportpyme.com.crt -text -noout

# Verificar que la clave privada coincide con el certificado
openssl x509 -noout -modulus -in exportpyme.com.crt | openssl md5
openssl rsa -noout -modulus -in exportpyme.com.key | openssl md5
```

## Seguridad

⚠️ **IMPORTANTE**: 
- Nunca commitear las claves privadas (.key) al repositorio
- Mantener backups seguros de los certificados
- Usar certificados de al menos 2048 bits RSA
- Renovar certificados antes de que expiren