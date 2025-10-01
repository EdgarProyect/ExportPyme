import Constants from 'expo-constants';

// Configuración de entornos
const ENV = {
  development: {
    API_URL: 'http://localhost:8000',
    WEB_URL: 'http://localhost:3000',
    MOBILE_URL: 'http://localhost:19006',
    DEBUG: true,
  },
  staging: {
    API_URL: 'https://api-staging.exportpyme.com',
    WEB_URL: 'https://staging.exportpyme.com',
    MOBILE_URL: 'https://mobile-staging.exportpyme.com',
    DEBUG: true,
  },
  production: {
    API_URL: 'https://api.exportpyme.com',
    WEB_URL: 'https://exportpyme.com',
    MOBILE_URL: 'https://mobile.exportpyme.com',
    DEBUG: false,
  },
};

// Función para detectar el entorno
const getEnvironment = () => {
  // 1. Primero verificar si hay una variable de entorno explícita
  if (Constants.expoConfig?.extra?.environment) {
    return Constants.expoConfig.extra.environment;
  }

  // 2. Verificar variables de entorno de Expo
  if (process.env.EXPO_PUBLIC_ENVIRONMENT) {
    return process.env.EXPO_PUBLIC_ENVIRONMENT;
  }

  // 3. Detectar por NODE_ENV
  if (process.env.NODE_ENV === 'production') {
    return 'production';
  }

  // 4. Detectar por URL del API si está configurada
  const apiUrl = Constants.expoConfig?.extra?.apiUrl || process.env.EXPO_PUBLIC_API_URL;
  if (apiUrl) {
    if (apiUrl.includes('localhost') || apiUrl.includes('127.0.0.1')) {
      return 'development';
    }
    if (apiUrl.includes('staging')) {
      return 'staging';
    }
    if (apiUrl.includes('exportpyme.com')) {
      return 'production';
    }
  }

  // 5. Por defecto, desarrollo
  return 'development';
};

// Obtener configuración actual
const currentEnv = getEnvironment();
const config = ENV[currentEnv];

// Permitir override de URLs específicas desde variables de entorno
const getConfig = () => {
  return {
    ...config,
    API_URL: process.env.EXPO_PUBLIC_API_URL || 
             Constants.expoConfig?.extra?.apiUrl || 
             config.API_URL,
    
    WEB_URL: process.env.EXPO_PUBLIC_WEB_URL || 
             Constants.expoConfig?.extra?.webUrl || 
             config.WEB_URL,
    
    MOBILE_URL: process.env.EXPO_PUBLIC_MOBILE_URL || 
                Constants.expoConfig?.extra?.mobileUrl || 
                config.MOBILE_URL,
    
    // Información del entorno
    ENVIRONMENT: currentEnv,
    IS_DEV: currentEnv === 'development',
    IS_STAGING: currentEnv === 'staging',
    IS_PROD: currentEnv === 'production',
    
    // Configuraciones adicionales
    APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || 
              Constants.expoConfig?.extra?.appName || 
              'ExportPyme',
    
    APP_VERSION: process.env.EXPO_PUBLIC_VERSION || 
                 Constants.expoConfig?.extra?.version || 
                 '1.0.0',
    
    // Configuración de API
    API_TIMEOUT: config.DEBUG ? 30000 : 10000, // 30s en dev, 10s en prod
    
    // Configuración de logs
    ENABLE_LOGS: config.DEBUG,
    
    // URLs completas para diferentes servicios
    ENDPOINTS: {
      AUTH: `${process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl || config.API_URL}/auth`,
      USERS: `${process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl || config.API_URL}/users`,
      PRODUCTS: `${process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl || config.API_URL}/products`,
      EXPORTS: `${process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl || config.API_URL}/exports`,
      DASHBOARD: `${process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl || config.API_URL}/dashboard`,
    },
  };
};

// Función para logging condicional
const log = (...args) => {
  if (getConfig().ENABLE_LOGS) {
    console.log('[Config]', ...args);
  }
};

// Función para validar configuración
const validateConfig = () => {
  const cfg = getConfig();
  const requiredFields = ['API_URL', 'APP_NAME', 'APP_VERSION'];
  
  for (const field of requiredFields) {
    if (!cfg[field]) {
      console.error(`[Config] Missing required field: ${field}`);
      return false;
    }
  }
  
  // Validar formato de URLs
  try {
    new URL(cfg.API_URL);
  } catch (error) {
    console.error(`[Config] Invalid API_URL format: ${cfg.API_URL}`);
    return false;
  }
  
  return true;
};

// Exportar configuración
const appConfig = getConfig();

// Validar al cargar
if (!validateConfig()) {
  console.warn('[Config] Configuration validation failed, some features may not work correctly');
}

// Log de configuración en desarrollo
log('Environment:', appConfig.ENVIRONMENT);
log('API URL:', appConfig.API_URL);
log('Debug mode:', appConfig.DEBUG);

export default appConfig;

// Exportar también funciones útiles
export {
  getEnvironment,
  validateConfig,
  log,
  ENV,
};