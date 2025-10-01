# ExportPyme - Sistema de Gestión de Exportaciones

## 📋 Descripción

ExportPyme es una aplicación completa para la gestión de exportaciones de pequeñas y medianas empresas. Incluye un backend API con FastAPI, una aplicación web frontend con React, y una aplicación móvil con React Native/Expo.

## 🏗️ Arquitectura del Sistema

### Backend (FastAPI)
- **Framework**: FastAPI 0.108.0
- **Base de datos**: PostgreSQL con SQLAlchemy 2.0.25
- **Autenticación**: JWT con python-jose
- **Documentación**: Swagger UI automática

### Frontend (React)
- **Framework**: React 18.2.0
- **UI Library**: Material-UI 5.15.3
- **Routing**: React Router DOM 6.20.1
- **Estado**: @tanstack/react-query 5.14.2
- **Formularios**: React Hook Form 7.48.2

### Mobile (React Native/Expo)
- **Framework**: Expo 50.0.0 + React Native 0.73.2
- **UI Library**: React Native Paper 5.12.3
- **Navegación**: React Navigation 6.x
- **Estado**: @tanstack/react-query 5.14.2

## 🚀 Instalación y Configuración

### Prerrequisitos
- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- Expo CLI (para desarrollo móvil)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend
```bash
cd frontend
npm install
```

### Mobile
```bash
cd mobile
npm install
```

## 🔧 Configuración de Variables de Entorno

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost/exportpyme
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_APP_NAME=ExportPyme
REACT_APP_VERSION=1.0.0
```

### Mobile (.env)
```env
EXPO_PUBLIC_API_URL=http://localhost:8000
EXPO_PUBLIC_APP_NAME=ExportPyme
EXPO_PUBLIC_VERSION=1.0.0
```

## 🏃‍♂️ Ejecución

### Desarrollo Local

#### Backend
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend
```bash
cd frontend
npm start
```

#### Mobile
```bash
cd mobile
expo start
```

### Usando Docker
```bash
docker-compose up -d
```

## 📱 Funcionalidades

### Gestión de Usuarios
- ✅ Registro y autenticación
- ✅ Perfiles de usuario
- ✅ Roles y permisos

### Gestión de Productos
- ✅ CRUD completo de productos
- ✅ Categorización
- ✅ Búsqueda y filtros
- ✅ Soft delete

### Gestión de Exportaciones
- ✅ Creación de exportaciones
- ✅ Selección de productos
- ✅ Cálculo de totales
- ✅ Seguimiento de estado

### Dashboard y Reportes
- ✅ Estadísticas generales
- ✅ Exportaciones recientes
- ✅ Métricas de productos
- ✅ Gráficos interactivos

## 🌐 Despliegue en cPanel

### Preparación
1. Ejecutar el script de despliegue:
   ```bash
   # Windows
   deploy.bat
   
   # Linux/Mac
   chmod +x deploy.sh
   ./deploy.sh
   ```

2. Subir el contenido de la carpeta `dist` a tu cPanel

3. Configurar las variables de entorno en tu hosting

### Configuración del Servidor
- El archivo `.cpanel.yml` está configurado para despliegue automático
- Asegúrate de que tu hosting soporte Python 3.8+ y Node.js

## 📚 API Documentation

Una vez ejecutado el backend, la documentación interactiva estará disponible en:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🧪 Testing

### Backend
```bash
cd backend
pytest
```

### Frontend
```bash
cd frontend
npm test
```

## 📦 Estructura del Proyecto

```
ExportPyme/
├── backend/                 # API FastAPI
│   ├── app/
│   │   ├── routes/         # Endpoints de la API
│   │   ├── models.py       # Modelos de base de datos
│   │   ├── schemas.py      # Esquemas Pydantic
│   │   └── services.py     # Lógica de negocio
│   └── requirements.txt
├── frontend/               # Aplicación React
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   └── App.js         # Componente principal
│   └── package.json
├── mobile/                 # Aplicación React Native/Expo
│   ├── src/
│   │   ├── screens/       # Pantallas de la app
│   │   ├── components/    # Componentes reutilizables
│   │   └── services/      # Servicios API
│   └── package.json
├── docs/                   # Documentación
├── docker-compose.yml      # Configuración Docker
└── deploy.bat/deploy.sh    # Scripts de despliegue
```

## 🔒 Seguridad

- ✅ Autenticación JWT
- ✅ Validación de datos con Pydantic
- ✅ Sanitización de inputs
- ✅ CORS configurado
- ✅ Rate limiting
- ✅ Encriptación de contraseñas

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 📞 Soporte

Para soporte técnico o consultas:
- Email: support@exportpyme.com
- Documentación: [docs/](docs/)
- Issues: GitHub Issues

## 🔄 Changelog

### v1.0.0 (2024)
- ✅ Implementación inicial del sistema completo
- ✅ Backend API con FastAPI
- ✅ Frontend web con React
- ✅ Aplicación móvil con Expo
- ✅ Sistema de autenticación
- ✅ Gestión de productos y exportaciones
- ✅ Dashboard con estadísticas
- ✅ Configuración para despliegue en cPanel