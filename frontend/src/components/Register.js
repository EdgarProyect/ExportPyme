import React from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../App';

const Register = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    
    const result = await registerUser({
      username: data.username,
      email: data.email,
      password: data.password,
      full_name: data.fullName,
      company_name: data.companyName,
      phone: data.phone
    });
    
    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  if (success) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          backgroundColor: 'grey.100'
        }}
      >
        <Paper elevation={3} sx={{ p: 4, maxWidth: 400, textAlign: 'center' }}>
          <Alert severity="success" sx={{ mb: 2 }}>
            {t('registerSuccess')}
          </Alert>
          <Typography>
            Redirigiendo al login...
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: 'grey.100',
        py: 2
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 500,
          display: 'flex',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <Typography variant="h4" component="h1" textAlign="center" gutterBottom>
          ExportPyme
        </Typography>
        
        <Typography variant="h6" component="h2" textAlign="center" color="text.secondary">
          {t('register')}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            fullWidth
            label={t('username')}
            {...register('username', {
              required: t('username') + ' es requerido',
              minLength: {
                value: 3,
                message: 'El nombre de usuario debe tener al menos 3 caracteres'
              }
            })}
            error={!!errors.username}
            helperText={errors.username?.message}
            disabled={loading}
          />

          <TextField
            fullWidth
            label={t('email')}
            type="email"
            {...register('email', {
              required: t('email') + ' es requerido',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Email inválido'
              }
            })}
            error={!!errors.email}
            helperText={errors.email?.message}
            disabled={loading}
          />

          <TextField
            fullWidth
            label={t('fullName')}
            {...register('fullName', {
              required: t('fullName') + ' es requerido'
            })}
            error={!!errors.fullName}
            helperText={errors.fullName?.message}
            disabled={loading}
          />

          <TextField
            fullWidth
            label={t('companyName')}
            {...register('companyName')}
            disabled={loading}
          />

          <TextField
            fullWidth
            label={t('phone')}
            {...register('phone')}
            disabled={loading}
          />

          <TextField
            fullWidth
            label={t('password')}
            type="password"
            {...register('password', {
              required: t('password') + ' es requerida',
              minLength: {
                value: 6,
                message: 'La contraseña debe tener al menos 6 caracteres'
              }
            })}
            error={!!errors.password}
            helperText={errors.password?.message}
            disabled={loading}
          />

          <TextField
            fullWidth
            label="Confirmar Contraseña"
            type="password"
            {...register('confirmPassword', {
              required: 'Confirmar contraseña es requerido',
              validate: value =>
                value === password || 'Las contraseñas no coinciden'
            })}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
            disabled={loading}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? <CircularProgress size={24} /> : t('register')}
          </Button>
        </Box>

        <Box textAlign="center" mt={2}>
          <Typography variant="body2">
            ¿Ya tienes cuenta?{' '}
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate('/login')}
              sx={{ textDecoration: 'none' }}
            >
              {t('login')}
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default Register;