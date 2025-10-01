# API Documentation - ExportPyme

## 🔗 Base URL
```
http://localhost:8000
```

## 🔐 Autenticación

La API utiliza JWT (JSON Web Tokens) para la autenticación. Incluye el token en el header:
```
Authorization: Bearer <your-jwt-token>
```

## 📋 Endpoints

### Authentication

#### POST /auth/register
Registra un nuevo usuario.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "full_name": "John Doe"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "is_active": true
  }
}
```

#### POST /auth/login
Inicia sesión de usuario.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "is_active": true
  }
}
```

### Users

#### GET /users/me
Obtiene información del usuario actual.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "full_name": "John Doe",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### PUT /users/me
Actualiza información del usuario actual.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "full_name": "John Smith",
  "email": "johnsmith@example.com"
}
```

### Products

#### GET /products
Obtiene lista de productos con paginación.

**Query Parameters:**
- `skip` (int): Número de registros a omitir (default: 0)
- `limit` (int): Número máximo de registros (default: 100)
- `search` (str): Término de búsqueda
- `category` (str): Filtrar por categoría

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Producto A",
      "description": "Descripción del producto",
      "price": 99.99,
      "category": "Electronics",
      "stock": 50,
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 1,
  "skip": 0,
  "limit": 100
}
```

#### POST /products
Crea un nuevo producto.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Nuevo Producto",
  "description": "Descripción del nuevo producto",
  "price": 149.99,
  "category": "Electronics",
  "stock": 25
}
```

**Response:**
```json
{
  "id": 2,
  "name": "Nuevo Producto",
  "description": "Descripción del nuevo producto",
  "price": 149.99,
  "category": "Electronics",
  "stock": 25,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### GET /products/{product_id}
Obtiene un producto específico.

**Response:**
```json
{
  "id": 1,
  "name": "Producto A",
  "description": "Descripción del producto",
  "price": 99.99,
  "category": "Electronics",
  "stock": 50,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### PUT /products/{product_id}
Actualiza un producto existente.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Producto Actualizado",
  "description": "Nueva descripción",
  "price": 119.99,
  "stock": 30
}
```

#### DELETE /products/{product_id}
Elimina un producto (soft delete).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Product deleted successfully"
}
```

### Exports

#### GET /exports
Obtiene lista de exportaciones del usuario.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `skip` (int): Número de registros a omitir (default: 0)
- `limit` (int): Número máximo de registros (default: 100)
- `status` (str): Filtrar por estado

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "destination_country": "USA",
      "total_amount": 1999.98,
      "status": "pending",
      "created_at": "2024-01-01T00:00:00Z",
      "products": [
        {
          "product_id": 1,
          "quantity": 2,
          "unit_price": 99.99,
          "product": {
            "id": 1,
            "name": "Producto A",
            "category": "Electronics"
          }
        }
      ]
    }
  ],
  "total": 1,
  "skip": 0,
  "limit": 100
}
```

#### POST /exports
Crea una nueva exportación.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "destination_country": "USA",
  "products": [
    {
      "product_id": 1,
      "quantity": 2
    },
    {
      "product_id": 2,
      "quantity": 1
    }
  ]
}
```

**Response:**
```json
{
  "id": 2,
  "destination_country": "USA",
  "total_amount": 249.97,
  "status": "pending",
  "created_at": "2024-01-01T00:00:00Z",
  "products": [
    {
      "product_id": 1,
      "quantity": 2,
      "unit_price": 99.99
    },
    {
      "product_id": 2,
      "quantity": 1,
      "unit_price": 149.99
    }
  ]
}
```

#### GET /exports/{export_id}
Obtiene una exportación específica.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "destination_country": "USA",
  "total_amount": 1999.98,
  "status": "pending",
  "created_at": "2024-01-01T00:00:00Z",
  "products": [
    {
      "product_id": 1,
      "quantity": 2,
      "unit_price": 99.99,
      "product": {
        "id": 1,
        "name": "Producto A",
        "description": "Descripción del producto",
        "category": "Electronics"
      }
    }
  ]
}
```

#### PUT /exports/{export_id}/status
Actualiza el estado de una exportación.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Response:**
```json
{
  "id": 1,
  "status": "shipped",
  "updated_at": "2024-01-01T12:00:00Z"
}
```

### Dashboard

#### GET /dashboard/stats
Obtiene estadísticas del dashboard.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "total_products": 150,
  "total_exports": 45,
  "pending_exports": 12,
  "total_revenue": 125000.50,
  "recent_exports": [
    {
      "id": 1,
      "destination_country": "USA",
      "total_amount": 1999.98,
      "status": "pending",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "top_products": [
    {
      "product_id": 1,
      "name": "Producto A",
      "total_exported": 25,
      "revenue": 2499.75
    }
  ]
}
```

## 📊 Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `500` - Internal Server Error

## 🔍 Error Responses

```json
{
  "detail": "Error message description"
}
```

Para errores de validación:
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

## 📝 Rate Limiting

- Límite general: 100 requests por minuto
- Autenticación: 5 intentos por minuto
- Creación de recursos: 10 requests por minuto

## 🔧 Filtros y Búsqueda

### Productos
- `search`: Busca en nombre y descripción
- `category`: Filtra por categoría exacta
- `min_price` / `max_price`: Rango de precios
- `in_stock`: Solo productos con stock

### Exportaciones
- `status`: pending, processing, shipped, delivered, cancelled
- `country`: País de destino
- `date_from` / `date_to`: Rango de fechas

## 📱 Paginación

Todos los endpoints de listado soportan paginación:
- `skip`: Número de registros a omitir
- `limit`: Número máximo de registros (máximo 100)

La respuesta incluye:
- `items`: Array de elementos
- `total`: Total de registros
- `skip`: Registros omitidos
- `limit`: Límite aplicado