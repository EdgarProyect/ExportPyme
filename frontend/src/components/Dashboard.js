import React from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Inventory as ProductsIcon,
  LocalShipping as ExportsIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../App';
import axios from 'axios';

const StatCard = ({ title, value, icon, color, loading }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 48,
            height: 48,
            borderRadius: 2,
            backgroundColor: `${color}.light`,
            color: `${color}.main`,
            mr: 2
          }}
        >
          {icon}
        </Box>
        <Typography variant="h6" component="div">
          {title}
        </Typography>
      </Box>
      <Typography variant="h4" component="div" color="text.primary">
        {loading ? <CircularProgress size={24} /> : value}
      </Typography>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Fetch dashboard statistics
  const { data: products, isLoading: productsLoading } = useQuery(
    'products',
    () => axios.get('/products').then(res => res.data),
    { staleTime: 5 * 60 * 1000 } // 5 minutes
  );

  const { data: exports, isLoading: exportsLoading } = useQuery(
    'exports',
    () => axios.get('/exports').then(res => res.data),
    { staleTime: 5 * 60 * 1000 } // 5 minutes
  );

  // Calculate statistics
  const totalProducts = products?.length || 0;
  const totalExports = exports?.length || 0;
  const totalValue = exports?.reduce((sum, exp) => sum + (exp.total_value || 0), 0) || 0;
  const recentExports = exports?.filter(exp => {
    const exportDate = new Date(exp.export_date);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return exportDate >= thirtyDaysAgo;
  })?.length || 0;

  const quickActions = [
    {
      title: 'Agregar Producto',
      description: 'Registra un nuevo producto para exportar',
      action: () => navigate('/products'),
      color: 'primary'
    },
    {
      title: 'Nueva Exportación',
      description: 'Crea una nueva exportación',
      action: () => navigate('/exports'),
      color: 'secondary'
    },
    {
      title: 'Ver Productos',
      description: 'Gestiona tu catálogo de productos',
      action: () => navigate('/products'),
      color: 'info'
    },
    {
      title: 'Ver Exportaciones',
      description: 'Revisa tus exportaciones',
      action: () => navigate('/exports'),
      color: 'success'
    }
  ];

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('welcome')}, {user?.full_name || user?.username}!
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Resumen de tu actividad de exportación
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Productos"
            value={totalProducts}
            icon={<ProductsIcon />}
            color="primary"
            loading={productsLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Exportaciones"
            value={totalExports}
            icon={<ExportsIcon />}
            color="secondary"
            loading={exportsLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Valor Total"
            value={`$${totalValue.toLocaleString()}`}
            icon={<MoneyIcon />}
            color="success"
            loading={exportsLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Exportaciones (30d)"
            value={recentExports}
            icon={<TrendingUpIcon />}
            color="info"
            loading={exportsLoading}
          />
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Typography variant="h5" component="h2" gutterBottom>
        Acciones Rápidas
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {quickActions.map((action, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" component="div" gutterBottom>
                  {action.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {action.description}
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  color={action.color}
                  onClick={action.action}
                  variant="contained"
                  fullWidth
                >
                  Ir
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Recent Activity */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" component="h3" gutterBottom>
          Actividad Reciente
        </Typography>
        
        {exportsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        ) : exports && exports.length > 0 ? (
          <Box>
            {exports.slice(0, 5).map((exportItem) => (
              <Box
                key={exportItem.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 2,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '&:last-child': { borderBottom: 'none' }
                }}
              >
                <Box>
                  <Typography variant="body1">
                    Exportación #{exportItem.export_number}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {exportItem.destination_country} - {new Date(exportItem.export_date).toLocaleDateString()}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body1" fontWeight="bold">
                    ${exportItem.total_value?.toLocaleString() || '0'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {exportItem.status}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <Alert severity="info">
            No hay exportaciones registradas aún. ¡Crea tu primera exportación!
          </Alert>
        )}
      </Paper>
    </Box>
  );
};

export default Dashboard;