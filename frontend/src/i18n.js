import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  es: {
    translation: {
      // Navegación
      "dashboard": "Panel de Control",
      "products": "Productos",
      "exports": "Exportaciones",
      "profile": "Perfil",
      "logout": "Cerrar Sesión",
      "login": "Iniciar Sesión",
      "register": "Registrarse",
      
      // Formularios
      "email": "Correo Electrónico",
      "password": "Contraseña",
      "username": "Nombre de Usuario",
      "fullName": "Nombre Completo",
      "companyName": "Nombre de la Empresa",
      "phone": "Teléfono",
      "save": "Guardar",
      "cancel": "Cancelar",
      "edit": "Editar",
      "delete": "Eliminar",
      "create": "Crear",
      "update": "Actualizar",
      
      // Productos
      "productName": "Nombre del Producto",
      "description": "Descripción",
      "category": "Categoría",
      "price": "Precio",
      "currency": "Moneda",
      "weight": "Peso (kg)",
      "dimensions": "Dimensiones",
      "hsCode": "Código HS",
      "originCountry": "País de Origen",
      "addProduct": "Agregar Producto",
      "editProduct": "Editar Producto",
      
      // Exportaciones
      "destinationCountry": "País de Destino",
      "destinationPort": "Puerto de Destino",
      "shippingMethod": "Método de Envío",
      "incoterm": "Incoterm",
      "exportDate": "Fecha de Exportación",
      "estimatedDelivery": "Entrega Estimada",
      "notes": "Notas",
      "status": "Estado",
      "totalValue": "Valor Total",
      "exportNumber": "Número de Exportación",
      "addExport": "Crear Exportación",
      "editExport": "Editar Exportación",
      
      // Estados
      "draft": "Borrador",
      "confirmed": "Confirmado",
      "shipped": "Enviado",
      "delivered": "Entregado",
      
      // Mensajes
      "welcome": "Bienvenido a ExportPyme",
      "loginSuccess": "Inicio de sesión exitoso",
      "loginError": "Error en el inicio de sesión",
      "registerSuccess": "Registro exitoso",
      "registerError": "Error en el registro",
      "saveSuccess": "Guardado exitosamente",
      "saveError": "Error al guardar",
      "deleteSuccess": "Eliminado exitosamente",
      "deleteError": "Error al eliminar",
      "loading": "Cargando...",
      "noData": "No hay datos disponibles"
    }
  },
  en: {
    translation: {
      // Navigation
      "dashboard": "Dashboard",
      "products": "Products",
      "exports": "Exports",
      "profile": "Profile",
      "logout": "Logout",
      "login": "Login",
      "register": "Register",
      
      // Forms
      "email": "Email",
      "password": "Password",
      "username": "Username",
      "fullName": "Full Name",
      "companyName": "Company Name",
      "phone": "Phone",
      "save": "Save",
      "cancel": "Cancel",
      "edit": "Edit",
      "delete": "Delete",
      "create": "Create",
      "update": "Update",
      
      // Products
      "productName": "Product Name",
      "description": "Description",
      "category": "Category",
      "price": "Price",
      "currency": "Currency",
      "weight": "Weight (kg)",
      "dimensions": "Dimensions",
      "hsCode": "HS Code",
      "originCountry": "Origin Country",
      "addProduct": "Add Product",
      "editProduct": "Edit Product",
      
      // Exports
      "destinationCountry": "Destination Country",
      "destinationPort": "Destination Port",
      "shippingMethod": "Shipping Method",
      "incoterm": "Incoterm",
      "exportDate": "Export Date",
      "estimatedDelivery": "Estimated Delivery",
      "notes": "Notes",
      "status": "Status",
      "totalValue": "Total Value",
      "exportNumber": "Export Number",
      "addExport": "Create Export",
      "editExport": "Edit Export",
      
      // Status
      "draft": "Draft",
      "confirmed": "Confirmed",
      "shipped": "Shipped",
      "delivered": "Delivered",
      
      // Messages
      "welcome": "Welcome to ExportPyme",
      "loginSuccess": "Login successful",
      "loginError": "Login error",
      "registerSuccess": "Registration successful",
      "registerError": "Registration error",
      "saveSuccess": "Saved successfully",
      "saveError": "Save error",
      "deleteSuccess": "Deleted successfully",
      "deleteError": "Delete error",
      "loading": "Loading...",
      "noData": "No data available"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'es',
    fallbackLng: 'es',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;