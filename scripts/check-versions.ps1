# Script para verificar versiones de dependencias - ExportPyme
# Autor: Sistema de desarrollo ExportPyme
# Descripcion: Verifica las versiones actuales e identifica actualizaciones disponibles

param(
    [switch]$Detailed,
    [switch]$UpdateAll,
    [string]$Component = "all"
)

# Colores para output
$Red = "Red"
$Green = "Green"
$Yellow = "Yellow"
$Blue = "Cyan"
$White = "White"

# Funcion para mostrar encabezado
function Show-Header {
    Write-Host "=" * 80 -ForegroundColor $Blue
    Write-Host "    VERIFICADOR DE VERSIONES - EXPORTPYME" -ForegroundColor $Blue
    Write-Host "=" * 80 -ForegroundColor $Blue
    Write-Host ""
}

# Funcion para verificar si un comando existe
function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

# Funcion para obtener version de Node.js
function Get-NodeVersion {
    if (Test-Command "node") {
        $version = node --version 2>$null
        return $version -replace "v", ""
    }
    return $null
}

# Funcion para obtener version de npm
function Get-NpmVersion {
    if (Test-Command "npm") {
        $version = npm --version 2>$null
        return $version
    }
    return $null
}

# Funcion para obtener version de Docker
function Get-DockerVersion {
    if (Test-Command "docker") {
        $version = docker --version 2>$null
        if ($version -match "Docker version (\d+\.\d+\.\d+)") {
            return $matches[1]
        }
    }
    return $null
}

# Funcion para obtener version de Docker Compose
function Get-DockerComposeVersion {
    if (Test-Command "docker-compose") {
        $version = docker-compose --version 2>$null
        if ($version -match "docker-compose version (\d+\.\d+\.\d+)") {
            return $matches[1]
        }
    }
    return $null
}

# Funcion para obtener version de Expo CLI
function Get-ExpoVersion {
    if (Test-Command "npx") {
        try {
            $version = npx expo --version 2>$null
            return $version
        }
        catch {
            return $null
        }
    }
    return $null
}

# Funcion para verificar dependencias de package.json
function Check-PackageJsonDependencies {
    param([string]$Path)
    
    if (-not (Test-Path "$Path\package.json")) {
        Write-Host "  [ERROR] package.json no encontrado en $Path" -ForegroundColor $Red
        return
    }

    Write-Host "  [INFO] Verificando dependencias en $Path..." -ForegroundColor $Blue
    
    Push-Location $Path
    try {
        # Verificar dependencias desactualizadas
        $outdated = npm outdated --json 2>$null | ConvertFrom-Json -ErrorAction SilentlyContinue
        
        if ($outdated -and $outdated.PSObject.Properties.Count -gt 0) {
            Write-Host "  [WARNING] Dependencias desactualizadas encontradas:" -ForegroundColor $Yellow
            
            $outdated.PSObject.Properties | ForEach-Object {
                $name = $_.Name
                $info = $_.Value
                Write-Host "    • $name" -ForegroundColor $White
                Write-Host "      Actual: $($info.current)" -ForegroundColor $Red
                Write-Host "      Deseada: $($info.wanted)" -ForegroundColor $Yellow
                Write-Host "      Ultima: $($info.latest)" -ForegroundColor $Green
                Write-Host ""
            }
        }
        else {
            Write-Host "  [OK] Todas las dependencias estan actualizadas" -ForegroundColor $Green
        }
    }
    catch {
        Write-Host "  [ERROR] Error al verificar dependencias: $($_.Exception.Message)" -ForegroundColor $Red
    }
    finally {
        Pop-Location
    }
}

# Funcion para mostrar informacion de version
function Show-VersionInfo {
    param(
        [string]$Name,
        [string]$Current,
        [string]$Recommended,
        [string]$Status
    )
    
    $statusColor = switch ($Status) {
        "OK" { $Green }
        "UPDATE" { $Yellow }
        "MISSING" { $Red }
        default { $White }
    }
    
    $statusIcon = switch ($Status) {
        "OK" { "[OK]" }
        "UPDATE" { "[UPDATE]" }
        "MISSING" { "[MISSING]" }
        default { "[INFO]" }
    }
    
    Write-Host "  $statusIcon $Name" -ForegroundColor $statusColor
    if ($Current) {
        Write-Host "    Version actual: $Current" -ForegroundColor $White
    }
    if ($Recommended -and $Status -eq "UPDATE") {
        Write-Host "    Version recomendada: $Recommended" -ForegroundColor $Green
    }
    Write-Host ""
}

# Funcion principal
function Main {
    Show-Header
    
    Write-Host "[INFO] Verificando herramientas del sistema..." -ForegroundColor $Blue
    Write-Host ""
    
    # Verificar Node.js
    $nodeVersion = Get-NodeVersion
    if ($nodeVersion) {
        $nodeRecommended = "18.0.0"
        $nodeStatus = if ([version]$nodeVersion -ge [version]$nodeRecommended) { "OK" } else { "UPDATE" }
        Show-VersionInfo "Node.js" $nodeVersion $nodeRecommended $nodeStatus
    }
    else {
        Show-VersionInfo "Node.js" $null $null "MISSING"
    }
    
    # Verificar npm
    $npmVersion = Get-NpmVersion
    if ($npmVersion) {
        $npmRecommended = "9.0.0"
        $npmStatus = if ([version]$npmVersion -ge [version]$npmRecommended) { "OK" } else { "UPDATE" }
        Show-VersionInfo "npm" $npmVersion $npmRecommended $npmStatus
    }
    else {
        Show-VersionInfo "npm" $null $null "MISSING"
    }
    
    # Verificar Docker
    $dockerVersion = Get-DockerVersion
    if ($dockerVersion) {
        $dockerRecommended = "20.0.0"
        $dockerStatus = if ([version]$dockerVersion -ge [version]$dockerRecommended) { "OK" } else { "UPDATE" }
        Show-VersionInfo "Docker" $dockerVersion $dockerRecommended $dockerStatus
    }
    else {
        Show-VersionInfo "Docker" $null $null "MISSING"
    }
    
    # Verificar Docker Compose
    $composeVersion = Get-DockerComposeVersion
    if ($composeVersion) {
        $composeRecommended = "2.0.0"
        $composeStatus = if ([version]$composeVersion -ge [version]$composeRecommended) { "OK" } else { "UPDATE" }
        Show-VersionInfo "Docker Compose" $composeVersion $composeRecommended $composeStatus
    }
    else {
        Show-VersionInfo "Docker Compose" $null $null "MISSING"
    }
    
    # Verificar Expo CLI
    $expoVersion = Get-ExpoVersion
    if ($expoVersion) {
        Show-VersionInfo "Expo CLI" $expoVersion $null "OK"
    }
    else {
        Show-VersionInfo "Expo CLI" $null $null "MISSING"
    }
    
    Write-Host ""
    Write-Host "[INFO] Verificando dependencias del proyecto..." -ForegroundColor $Blue
    Write-Host ""
    
    # Verificar dependencias de cada modulo
    $modules = @(
        @{ Name = "Backend"; Path = "backend" },
        @{ Name = "Frontend"; Path = "frontend" },
        @{ Name = "Mobile"; Path = "mobile" }
    )
    
    foreach ($module in $modules) {
        if (Test-Path $module.Path) {
            Write-Host "[MODULE] $($module.Name):" -ForegroundColor $Blue
            Check-PackageJsonDependencies $module.Path
        }
        else {
            Write-Host "[MODULE] $($module.Name): [ERROR] Directorio no encontrado" -ForegroundColor $Red
        }
        Write-Host ""
    }
    
    # Mostrar recomendaciones
    Write-Host "[RECOMMENDATIONS] RECOMENDACIONES:" -ForegroundColor $Blue
    Write-Host "=" * 50 -ForegroundColor $Blue
    Write-Host ""
    
    if (-not $nodeVersion) {
        Write-Host "• Instalar Node.js desde: https://nodejs.org/" -ForegroundColor $Yellow
    }
    elseif ([version]$nodeVersion -lt [version]"18.0.0") {
        Write-Host "• Actualizar Node.js a la version 18+ para mejor compatibilidad" -ForegroundColor $Yellow
    }
    
    if (-not $dockerVersion) {
        Write-Host "• Instalar Docker Desktop desde: https://www.docker.com/products/docker-desktop" -ForegroundColor $Yellow
    }
    
    if (-not $expoVersion) {
        Write-Host "• Instalar Expo CLI: npm install -g @expo/cli" -ForegroundColor $Yellow
    }
    
    Write-Host "• Para actualizar dependencias de npm: npm update" -ForegroundColor $Green
    Write-Host "• Para actualizar dependencias globalmente: npm update -g" -ForegroundColor $Green
    Write-Host "• Para verificar vulnerabilidades: npm audit" -ForegroundColor $Green
    Write-Host "• Para corregir vulnerabilidades: npm audit fix" -ForegroundColor $Green
    
    Write-Host ""
    Write-Host "[SUCCESS] Verificacion completada!" -ForegroundColor $Green
    Write-Host ""
}

# Ejecutar script principal
Main