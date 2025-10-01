import React from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  Fab,
  Autocomplete,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Remove as RemoveIcon
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const ExportDialog = ({ open, onClose, exportData, onSave }) => {
  const { t } = useTranslation();
  const [selectedProducts, setSelectedProducts] = React.useState([]);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control
  } = useForm({
    defaultValues: exportData || {}
  });

  // Fetch products for selection
  const { data: products } = useQuery(
    'products',
    () => axios.get('/products').then(res => res.data)
  );

  React.useEffect(() => {
    if (exportData) {
      reset(exportData);
      setSelectedProducts(exportData.items || []);
    } else {
      reset({
        destination_country: '',
        destination_port: '',
        shipping_method: 'Sea',
        incoterm: 'FOB',
        export_date: new Date().toISOString().split('T')[0],
        estimated_delivery: '',
        notes: '',
        status: 'draft'
      });
      setSelectedProducts([]);
    }
  }, [exportData, reset]);

  const addProduct = (product, quantity) => {
    if (product && quantity > 0) {
      const existingIndex = selectedProducts.findIndex(item => item.product_id === product.id);
      if (existingIndex >= 0) {
        const updated = [...selectedProducts];
        updated[existingIndex].quantity += quantity;
        setSelectedProducts(updated);
      } else {
        setSelectedProducts([...selectedProducts, {
          product_id: product.id,
          product: product,
          quantity: quantity,
          unit_price: product.price
        }]);
      }
    }
  };

  const removeProduct = (index) => {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index));
  };

  const onSubmit = (data) => {
    onSave({
      ...data,
      items: selectedProducts.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price
      }))
    });
  };

  const totalValue = selectedProducts.reduce((sum, item) => 
    sum + (item.quantity * item.unit_price), 0
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        {exportData ? t('editExport') : t('addExport')}
      </DialogTitle>
      <DialogContent>
        <Box component="form" sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('destinationCountry')}
                {...register('destination_country', { required: 'País de destino es requerido' })}
                error={!!errors.destination_country}
                helperText={errors.destination_country?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('destinationPort')}
                {...register('destination_port')}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('shippingMethod')}
                select
                SelectProps={{ native: true }}
                {...register('shipping_method')}
              >
                <option value="Sea">Marítimo</option>
                <option value="Air">Aéreo</option>
                <option value="Land">Terrestre</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('incoterm')}
                select
                SelectProps={{ native: true }}
                {...register('incoterm')}
              >
                <option value="FOB">FOB</option>
                <option value="CIF">CIF</option>
                <option value="EXW">EXW</option>
                <option value="DDP">DDP</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('exportDate')}
                type="date"
                InputLabelProps={{ shrink: true }}
                {...register('export_date', { required: 'Fecha de exportación es requerida' })}
                error={!!errors.export_date}
                helperText={errors.export_date?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('estimatedDelivery')}
                type="date"
                InputLabelProps={{ shrink: true }}
                {...register('estimated_delivery')}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('status')}
                select
                SelectProps={{ native: true }}
                {...register('status')}
              >
                <option value="draft">Borrador</option>
                <option value="confirmed">Confirmado</option>
                <option value="shipped">Enviado</option>
                <option value="delivered">Entregado</option>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('notes')}
                multiline
                rows={3}
                {...register('notes')}
              />
            </Grid>
          </Grid>

          {/* Product Selection */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Productos a Exportar
            </Typography>
            
            {products && (
              <ProductSelector
                products={products}
                onAddProduct={addProduct}
              />
            )}

            {/* Selected Products List */}
            {selectedProducts.length > 0 && (
              <Paper sx={{ mt: 2, p: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Productos Seleccionados
                </Typography>
                <List>
                  {selectedProducts.map((item, index) => (
                    <ListItem key={index} divider>
                      <ListItemText
                        primary={item.product?.name || `Producto ${item.product_id}`}
                        secondary={`Cantidad: ${item.quantity} | Precio unitario: $${item.unit_price} | Subtotal: $${(item.quantity * item.unit_price).toFixed(2)}`}
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          edge="end"
                          onClick={() => removeProduct(index)}
                          color="error"
                        >
                          <RemoveIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
                <Typography variant="h6" sx={{ mt: 2, textAlign: 'right' }}>
                  Total: ${totalValue.toFixed(2)}
                </Typography>
              </Paper>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('cancel')}</Button>
        <Button onClick={handleSubmit(onSubmit)} variant="contained">
          {t('save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ProductSelector = ({ products, onAddProduct }) => {
  const [selectedProduct, setSelectedProduct] = React.useState(null);
  const [quantity, setQuantity] = React.useState(1);

  const handleAdd = () => {
    if (selectedProduct && quantity > 0) {
      onAddProduct(selectedProduct, quantity);
      setSelectedProduct(null);
      setQuantity(1);
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
      <Autocomplete
        sx={{ flex: 1 }}
        options={products}
        getOptionLabel={(option) => option.name}
        value={selectedProduct}
        onChange={(event, newValue) => setSelectedProduct(newValue)}
        renderInput={(params) => (
          <TextField {...params} label="Seleccionar Producto" />
        )}
      />
      <TextField
        label="Cantidad"
        type="number"
        value={quantity}
        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
        sx={{ width: 120 }}
        inputProps={{ min: 1 }}
      />
      <Button
        variant="contained"
        onClick={handleAdd}
        disabled={!selectedProduct}
      >
        Agregar
      </Button>
    </Box>
  );
};

const Exports = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedExport, setSelectedExport] = React.useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [exportToDelete, setExportToDelete] = React.useState(null);

  // Fetch exports
  const { data: exports, isLoading, error } = useQuery(
    'exports',
    () => axios.get('/exports').then(res => res.data)
  );

  // Create export mutation
  const createMutation = useMutation(
    (exportData) => axios.post('/exports', exportData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('exports');
        setDialogOpen(false);
        setSelectedExport(null);
      }
    }
  );

  // Update export mutation
  const updateMutation = useMutation(
    ({ id, ...exportData }) => axios.put(`/exports/${id}`, exportData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('exports');
        setDialogOpen(false);
        setSelectedExport(null);
      }
    }
  );

  const handleSave = (exportData) => {
    if (selectedExport) {
      updateMutation.mutate({ id: selectedExport.id, ...exportData });
    } else {
      createMutation.mutate(exportData);
    }
  };

  const handleEdit = (exportItem) => {
    setSelectedExport(exportItem);
    setDialogOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'default';
      case 'confirmed': return 'info';
      case 'shipped': return 'warning';
      case 'delivered': return 'success';
      default: return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'draft': return 'Borrador';
      case 'confirmed': return 'Confirmado';
      case 'shipped': return 'Enviado';
      case 'delivered': return 'Entregado';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        Error al cargar exportaciones: {error.message}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {t('exports')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setSelectedExport(null);
            setDialogOpen(true);
          }}
        >
          {t('addExport')}
        </Button>
      </Box>

      {exports && exports.length > 0 ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Número</TableCell>
                <TableCell>País Destino</TableCell>
                <TableCell>Fecha Exportación</TableCell>
                <TableCell>Método Envío</TableCell>
                <TableCell>Valor Total</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exports.map((exportItem) => (
                <TableRow key={exportItem.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      #{exportItem.export_number}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body1">
                        {exportItem.destination_country}
                      </Typography>
                      {exportItem.destination_port && (
                        <Typography variant="body2" color="text.secondary">
                          {exportItem.destination_port}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {new Date(exportItem.export_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={exportItem.shipping_method}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body1" fontWeight="bold">
                      ${exportItem.total_value?.toLocaleString() || '0'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(exportItem.status)}
                      color={getStatusColor(exportItem.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(exportItem)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No hay exportaciones registradas
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Comienza creando tu primera exportación
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setSelectedExport(null);
              setDialogOpen(true);
            }}
          >
            {t('addExport')}
          </Button>
        </Paper>
      )}

      {/* Export Dialog */}
      <ExportDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setSelectedExport(null);
        }}
        exportData={selectedExport}
        onSave={handleSave}
      />

      {/* Floating Action Button for mobile */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          display: { xs: 'flex', sm: 'none' }
        }}
        onClick={() => {
          setSelectedExport(null);
          setDialogOpen(true);
        }}
      >
        <AddIcon />
      </Fab>
    </Box>
  );
};

export default Exports;