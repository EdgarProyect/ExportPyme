import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Container, Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// Components
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Exports from './components/Exports';
import Profile from './components/Profile';
import ProtectedRoute from './components/ProtectedRoute';

// API Configuration
axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Token management
const getToken = () => localStorage.getItem('token');
const setToken = (token) => localStorage.setItem('token', token);
const removeToken = () => localStorage.removeItem('token');

// Axios interceptor for authentication
axios.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth context
export const AuthContext = React.createContext();

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function App() {
  const { t } = useTranslation();
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  // Check if user is authenticated on app load
  React.useEffect(() => {
    const token = getToken();
    if (token) {
      // Verify token and get user info
      axios.get('/users/me')
        .then(response => {
          setUser(response.data);
        })
        .catch(() => {
          removeToken();
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      // Simulación temporal para pruebas sin backend
      console.log('Intento de login:', { email, password });
      
      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simular login exitoso
      const mockToken = 'mock-jwt-token-' + Date.now();
      const mockUser = {
        id: 1,
        email: email,
        full_name: 'Usuario Demo',
        username: email.split('@')[0]
      };
      
      setToken(mockToken);
      setUser(mockUser);
      
      return { success: true };
      
      // Código original comentado para cuando el backend esté disponible:
      // const formData = new FormData();
      // formData.append('username', email);
      // formData.append('password', password);
      // 
      // const response = await axios.post('/auth/token', formData);
      // const { access_token } = response.data;
      // 
      // setToken(access_token);
      // 
      // // Get user info
      // const userResponse = await axios.get('/users/me');
      // setUser(userResponse.data);
      // 
      // return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || t('loginError')
      };
    }
  };

  const register = async (userData) => {
    try {
      // Simulación temporal para pruebas sin backend
      console.log('Datos de registro:', userData);
      
      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simular registro exitoso
      return { 
        success: true, 
        data: { 
          id: Date.now(),
          email: userData.email,
          full_name: userData.full_name,
          username: userData.username
        }
      };
      
      // Código original comentado para cuando el backend esté disponible:
      // const response = await axios.post('/auth/register', userData);
      // return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || t('registerError')
      };
    }
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  const authValue = {
    user,
    login,
    register,
    logout,
    isAuthenticated: !!user
  };

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
      >
        {t('loading')}
      </Box>
    );
  }

  return (
    <AuthContext.Provider value={authValue}>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {user && <Navbar />}
        <Container 
          component="main" 
          maxWidth="lg" 
          sx={{ 
            flexGrow: 1, 
            py: user ? 3 : 0,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Routes>
            <Route 
              path="/login" 
              element={
                user ? <Navigate to="/dashboard" replace /> : <Login />
              } 
            />
            <Route 
              path="/register" 
              element={
                user ? <Navigate to="/dashboard" replace /> : <Register />
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/products" 
              element={
                <ProtectedRoute>
                  <Products />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/exports" 
              element={
                <ProtectedRoute>
                  <Exports />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/" 
              element={
                <Navigate to={user ? "/dashboard" : "/login"} replace />
              } 
            />
          </Routes>
        </Container>
      </Box>
    </AuthContext.Provider>
  );
}

export default App;