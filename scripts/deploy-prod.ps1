# Script de despliegue para producción - ExportPyme (Windows PowerShell)
# Este script automatiza el despliegue seguro en producción

param(
    [switch]$SkipBackup,
    [switch]$CleanImages,
    [switch]$SkipHealthCheck,
    [string]$Environment = "production"
)

# Configuración de colores para output
$Host.UI.RawUI.ForegroundColor = "White"

function Write-Log {
    param([string]$Message, [string]$Color = "Cyan")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Write-Host "[$timestamp] $Message" -ForegroundColor $Color
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Write-Warning-Custom {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "docker-compose.prod.yml")) {
    Write-Error-Custom "docker-compose.prod.yml no encontrado. Ejecutar desde el directorio raíz del proyecto."
    exit 1
}

# Verificar que existe el archivo .env
if (-not (Test-Path ".env")) {
    Write-Error-Custom "Archivo .env no encontrado. Crear uno basado en .env.example"
    exit 1
}

# Verificar Docker
try {
    docker --version | Out-Null
    Write-Log "Docker disponible"
} catch {
    Write-Error-Custom "Docker no está instalado o no está en el PATH"
    exit 1
}

# Verificar Docker Compose
try {
    docker-compose --version | Out-Null
    Write-Log "Docker Compose disponible"
} catch {
    Write-Error-Custom "Docker Compose no está instalado o no está en el PATH"
    exit 1
}

# Verificar certificados SSL
if (-not (Test-Path "nginx\ssl") -or -not (Test-Path "nginx\ssl\exportpyme.com.crt")) {
    Write-Warning-Custom "Certificados SSL no encontrados en nginx\ssl\"
    Write-Warning-Custom "El despliegue continuará pero HTTPS no funcionará correctamente"
    $continue = Read-Host "¿Continuar de todos modos? (y/N)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        exit 1
    }
}

Write-Log "Iniciando despliegue de producción..."

# 1. Backup de la base de datos si existe
if (-not $SkipBackup) {
    $containers = docker ps --format "{{.Names}}" | Where-Object { $_ -match "exportpyme-db-prod" }
    if ($containers) {
        Write-Log "Creando backup de la base de datos..."
        if (-not (Test-Path "backups")) {
            New-Item -ItemType Directory -Path "backups" | Out-Null
        }
        
        $backupFile = "backups\backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql"
        $env:POSTGRES_USER = if ($env:POSTGRES_USER) { $env:POSTGRES_USER } else { "exportpyme" }
        $env:POSTGRES_DB = if ($env:POSTGRES_DB) { $env:POSTGRES_DB } else { "exportpyme_db" }
        
        docker exec exportpyme-db-prod pg_dump -U $env:POSTGRES_USER $env:POSTGRES_DB > $backupFile
        Write-Success "Backup creado en $backupFile"
    }
}

# 2. Detener servicios existentes
Write-Log "Deteniendo servicios existentes..."
docker-compose -f docker-compose.prod.yml down

# 3. Limpiar imágenes antiguas (opcional)
if ($CleanImages) {
    Write-Log "Limpiando imágenes antiguas..."
    docker system prune -f
    docker image prune -f
}

# 4. Construir nuevas imágenes
Write-Log "Construyendo imágenes de producción..."
docker-compose -f docker-compose.prod.yml build --no-cache

# 5. Verificar que las imágenes se construyeron correctamente
Write-Log "Verificando imágenes construidas..."
$images = docker images | Select-String "exportpyme"
if (-not $images) {
    Write-Error-Custom "Error al construir las imágenes"
    exit 1
}

# 6. Iniciar servicios
Write-Log "Iniciando servicios de producción..."
docker-compose -f docker-compose.prod.yml up -d

# 7. Esperar a que los servicios estén listos
Write-Log "Esperando a que los servicios estén listos..."
Start-Sleep -Seconds 30

# 8. Verificar que todos los servicios están corriendo
Write-Log "Verificando estado de los servicios..."
$runningServices = docker-compose -f docker-compose.prod.yml ps | Select-String "Up"
if (-not $runningServices) {
    Write-Error-Custom "Algunos servicios no están corriendo correctamente"
    docker-compose -f docker-compose.prod.yml logs
    exit 1
}

# 9. Ejecutar health checks
if (-not $SkipHealthCheck) {
    Write-Log "Ejecutando health checks..."

    # Check backend
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Success "Backend: OK"
        } else {
            Write-Warning-Custom "Backend: Respuesta inesperada ($($response.StatusCode))"
        }
    } catch {
        Write-Warning-Custom "Backend: No responde en el health check"
    }

    # Check frontend
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Success "Frontend: OK"
        } else {
            Write-Warning-Custom "Frontend: Respuesta inesperada ($($response.StatusCode))"
        }
    } catch {
        Write-Warning-Custom "Frontend: No responde"
    }

    # Check mobile
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:19006" -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Success "Mobile: OK"
        } else {
            Write-Warning-Custom "Mobile: Respuesta inesperada ($($response.StatusCode))"
        }
    } catch {
        Write-Warning-Custom "Mobile: No responde"
    }

    # Check nginx (si está configurado)
    $nginxContainer = docker ps --format "{{.Names}}" | Where-Object { $_ -match "nginx" }
    if ($nginxContainer) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost/health" -TimeoutSec 10 -UseBasicParsing
            if ($response.StatusCode -eq 200) {
                Write-Success "Nginx: OK"
            } else {
                Write-Warning-Custom "Nginx: Respuesta inesperada ($($response.StatusCode))"
            }
        } catch {
            Write-Warning-Custom "Nginx: No responde en el health check"
        }
    }
}

# 10. Mostrar logs recientes
Write-Log "Logs recientes de los servicios:"
docker-compose -f docker-compose.prod.yml logs --tail=20

# 11. Mostrar estado final
Write-Log "Estado final de los servicios:"
docker-compose -f docker-compose.prod.yml ps

Write-Success "¡Despliegue completado!"

Write-Host ""
Write-Host "=== INFORMACIÓN POST-DESPLIEGUE ===" -ForegroundColor Magenta
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "Backend API: http://localhost:8000" -ForegroundColor White
Write-Host "Mobile: http://localhost:19006" -ForegroundColor White
Write-Host "Documentación API: http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "Para ver logs en tiempo real:" -ForegroundColor Yellow
Write-Host "docker-compose -f docker-compose.prod.yml logs -f" -ForegroundColor Gray
Write-Host ""
Write-Host "Para detener todos los servicios:" -ForegroundColor Yellow
Write-Host "docker-compose -f docker-compose.prod.yml down" -ForegroundColor Gray
Write-Host ""

# 12. Configurar monitoreo básico (opcional)
$setupMonitoring = Read-Host "¿Configurar monitoreo básico con tareas programadas? (y/N)"
if ($setupMonitoring -eq "y" -or $setupMonitoring -eq "Y") {
    Write-Log "Configurando monitoreo básico..."
    
    # Crear script de monitoreo
    $monitorScript = @"
# Script de monitoreo básico para ExportPyme (PowerShell)

`$logFile = "monitor.log"
`$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

# Verificar que todos los contenedores están corriendo
`$runningContainers = docker-compose -f docker-compose.prod.yml ps | Select-String "Up"
if (-not `$runningContainers) {
    Add-Content -Path `$logFile -Value "`$timestamp`: Algunos servicios no están corriendo"
}

# Verificar espacio en disco
`$disk = Get-WmiObject -Class Win32_LogicalDisk -Filter "DeviceID='C:'"
`$diskUsage = [math]::Round(((`$disk.Size - `$disk.FreeSpace) / `$disk.Size) * 100, 2)
if (`$diskUsage -gt 80) {
    Add-Content -Path `$logFile -Value "`$timestamp`: Espacio en disco bajo: `$diskUsage%"
}

# Verificar memoria
`$memory = Get-WmiObject -Class Win32_OperatingSystem
`$memUsage = [math]::Round(((`$memory.TotalVisibleMemorySize - `$memory.FreePhysicalMemory) / `$memory.TotalVisibleMemorySize) * 100, 2)
if (`$memUsage -gt 90) {
    Add-Content -Path `$logFile -Value "`$timestamp`: Uso de memoria alto: `$memUsage%"
}
"@

    $monitorScript | Out-File -FilePath "monitor.ps1" -Encoding UTF8
    
    Write-Host "Script de monitoreo creado: monitor.ps1" -ForegroundColor Green
    Write-Host "Para configurar tarea programada, ejecutar como administrador:" -ForegroundColor Yellow
    Write-Host "schtasks /create /tn `"ExportPyme Monitor`" /tr `"powershell.exe -File $(Get-Location)\monitor.ps1`" /sc minute /mo 5" -ForegroundColor Gray
    
    Write-Success "Monitoreo configurado. Logs en monitor.log"
}

Write-Success "¡Despliegue de producción completado exitosamente!"

# Función para mostrar ayuda
function Show-Help {
    Write-Host "Uso: .\deploy-prod.ps1 [OPCIONES]" -ForegroundColor White
    Write-Host ""
    Write-Host "Opciones:" -ForegroundColor Yellow
    Write-Host "  -SkipBackup         Omitir backup de base de datos" -ForegroundColor White
    Write-Host "  -CleanImages        Limpiar imágenes Docker antiguas" -ForegroundColor White
    Write-Host "  -SkipHealthCheck    Omitir verificaciones de salud" -ForegroundColor White
    Write-Host "  -Environment        Especificar entorno (default: production)" -ForegroundColor White
    Write-Host ""
    Write-Host "Ejemplos:" -ForegroundColor Yellow
    Write-Host "  .\deploy-prod.ps1" -ForegroundColor Gray
    Write-Host "  .\deploy-prod.ps1 -CleanImages" -ForegroundColor Gray
    Write-Host "  .\deploy-prod.ps1 -SkipBackup -SkipHealthCheck" -ForegroundColor Gray
}

# Si se pasa -Help, mostrar ayuda
if ($args -contains "-Help" -or $args -contains "--help" -or $args -contains "-h") {
    Show-Help
    exit 0
}