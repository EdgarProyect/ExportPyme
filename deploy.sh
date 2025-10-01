#!/bin/bash

# Script de despliegue para cPanel
echo "Iniciando despliegue de ExportPyme..."

# Construir frontend
echo "Construyendo frontend..."
cd frontend
npm install
npm run build
cd ..

# Preparar backend
echo "Preparando backend..."
cd backend
pip install -r requirements.txt
cd ..

# Crear estructura de directorios
echo "Creando estructura de directorios..."
mkdir -p dist/backend
mkdir -p dist/frontend
mkdir -p dist/mobile

# Copiar archivos
echo "Copiando archivos..."
cp -r backend/* dist/backend/
cp -r frontend/build/* dist/frontend/
cp -r mobile/* dist/mobile/
cp docker-compose.yml dist/
cp .cpanel.yml dist/

echo "Despliegue completado. Los archivos están en la carpeta 'dist'."
echo "Sube el contenido de la carpeta 'dist' a tu cPanel."