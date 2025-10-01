@echo off
echo Iniciando despliegue de ExportPyme...

REM Construir frontend
echo Construyendo frontend...
cd frontend
call npm install
call npm run build
cd ..

REM Preparar backend
echo Preparando backend...
cd backend
call pip install -r requirements.txt
cd ..

REM Crear estructura de directorios
echo Creando estructura de directorios...
if not exist "dist" mkdir dist
if not exist "dist\backend" mkdir dist\backend
if not exist "dist\frontend" mkdir dist\frontend
if not exist "dist\mobile" mkdir dist\mobile

REM Copiar archivos
echo Copiando archivos...
xcopy /E /I backend dist\backend
xcopy /E /I frontend\build dist\frontend
xcopy /E /I mobile dist\mobile
copy docker-compose.yml dist\
copy .cpanel.yml dist\

echo Despliegue completado. Los archivos estan en la carpeta 'dist'.
echo Sube el contenido de la carpeta 'dist' a tu cPanel.
pause