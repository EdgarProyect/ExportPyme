import React from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Avatar,
  Divider
} from '@mui/material';
import {
  Person as PersonIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../App';
import axios from 'axios';

const Profile = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: user || {}
  });

  React.useEffect(() => {
    if (user) {
      reset(user);
    }
  }, [user, reset]);

  // Update profile mutation
  const updateMutation = useMutation(
    (profileData) => axios.put('/users/me', profileData),
    {
      onSuccess: (response) => {
        queryClient.invalidateQueries('user');
        setSuccess(true);
        setError('');
        setTimeout(() => setSuccess(false), 3000);
      },
      onError: (error) => {
        setError(error.response?.data?.detail || 'Error al actualizar perfil');
        setSuccess(false);
      }
    }
  );

  const onSubmit = (data) => {
    updateMutation.mutate(data);
  };

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('profile')}
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Header */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 3 }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'primary.main',
                fontSize: '2rem'
              }}
            >
              {user.full_name?.charAt(0) || user.username?.charAt(0) || 'U'}
            </Avatar>
            <Box>
              <Typography variant="h5" component="h2">
                {user.full_name || user.username}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {user.email}
              </Typography>
              {user.company_name && (
                <Typography variant="body2" color="text.secondary">
                  {user.company_name}
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Profile Form */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" component="h3" gutterBottom>
              Información Personal
            </Typography>
            
            <Divider sx={{ mb: 3 }} />

            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {t('saveSuccess')}
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label={t('username')}
                    {...register('username', {
                      required: 'Nombre de usuario es requerido',
                      minLength: {
                        value: 3,
                        message: 'El nombre de usuario debe tener al menos 3 caracteres'
                      }
                    })}
                    error={!!errors.username}
                    helperText={errors.username?.message}
                    disabled={updateMutation.isLoading}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label={t('email')}
                    type="email"
                    {...register('email', {
                      required: 'Email es requerido',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Email inválido'
                      }
                    })}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    disabled={updateMutation.isLoading}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label={t('fullName')}
                    {...register('full_name', {
                      required: 'Nombre completo es requerido'
                    })}
                    error={!!errors.full_name}
                    helperText={errors.full_name?.message}
                    disabled={updateMutation.isLoading}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label={t('companyName')}
                    {...register('company_name')}
                    disabled={updateMutation.isLoading}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label={t('phone')}
                    {...register('phone')}
                    disabled={updateMutation.isLoading}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={() => reset(user)}
                      disabled={updateMutation.isLoading}
                    >
                      {t('cancel')}
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={updateMutation.isLoading ? <CircularProgress size={20} /> : <SaveIcon />}
                      disabled={updateMutation.isLoading}
                    >
                      {updateMutation.isLoading ? 'Guardando...' : t('save')}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* Account Information */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" component="h3" gutterBottom>
              Información de la Cuenta
            </Typography>
            
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Fecha de Registro
                </Typography>
                <Typography variant="body1">
                  {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'No disponible'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Última Actualización
                </Typography>
                <Typography variant="body1">
                  {user.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'No disponible'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Estado de la Cuenta
                </Typography>
                <Typography variant="body1" color="success.main">
                  Activa
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;