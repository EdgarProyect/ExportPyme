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
  Fab
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const ProductDialog = ({ open, onClose, product, onSave }) => {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: product || {}
  });

  React.useEffect(() => {
    if (product) {
      reset(product);
    } else {
      reset({
        name: '',
        description: '',
        category: '',
        price: '',
        currency: 'USD',
        weight: '',
        dimensions: '',
        hs_code: '',
        origin_country: ''
      });
    }
  }, [product, reset]);

  const onSubmit = (data) => {
    onSave({
      ...data,
      price: parseFloat(data.price),
      weight: parseFloat(data.weight)
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {product ? t('editProduct') : t('addProduct')}
      </DialogTitle>
      <DialogContent>
        <Box component="form" sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('productName')}
                {...register('name', { required: 'Nombre es requerido' })}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('category')}
                {...register('category', { required: 'Categoría es requerida' })}
                error={!!errors.category}
                helperText={errors.category?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('description')}
                multiline
                rows={3}
                {...register('description')}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('price')}
                type="number"
                step="0.01"
                {...register('price', { 
                  required: 'Precio es requerido',
                  min: { value: 0, message: 'El precio debe ser mayor a 0' }
                })}
                error={!!errors.price}
                helperText={errors.price?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('currency')}
                select
                SelectProps={{ native: true }}
                {...register('currency')}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="COP">COP</option>
                <option value="MXN">MXN</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('weight')}
                type="number"
                step="0.01"
                {...register('weight', {
                  min: { value: 0, message: 'El peso debe ser mayor a 0' }
                })}
                error={!!errors.weight}
                helperText={errors.weight?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('dimensions')}
                {...register('dimensions')}
                placeholder="Ej: 10x20x30 cm"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('hsCode')}
                {...register('hs_code')}
                placeholder="Ej: 1234.56.78"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('originCountry')}
                {...register('origin_country')}
                placeholder="Ej: Colombia"
              />
            </Grid>
          </Grid>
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

const Products = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [productToDelete, setProductToDelete] = React.useState(null);

  // Fetch products
  const { data: products, isLoading, error } = useQuery(
    'products',
    () => axios.get('/products').then(res => res.data)
  );

  // Create product mutation
  const createMutation = useMutation(
    (productData) => axios.post('/products', productData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        setDialogOpen(false);
        setSelectedProduct(null);
      }
    }
  );

  // Update product mutation
  const updateMutation = useMutation(
    ({ id, ...productData }) => axios.put(`/products/${id}`, productData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        setDialogOpen(false);
        setSelectedProduct(null);
      }
    }
  );

  // Delete product mutation
  const deleteMutation = useMutation(
    (id) => axios.delete(`/products/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        setDeleteConfirmOpen(false);
        setProductToDelete(null);
      }
    }
  );

  const handleSave = (productData) => {
    if (selectedProduct) {
      updateMutation.mutate({ id: selectedProduct.id, ...productData });
    } else {
      createMutation.mutate(productData);
    }
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setDialogOpen(true);
  };

  const handleDelete = (product) => {
    setProductToDelete(product);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteMutation.mutate(productToDelete.id);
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
        Error al cargar productos: {error.message}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {t('products')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setSelectedProduct(null);
            setDialogOpen(true);
          }}
        >
          {t('addProduct')}
        </Button>
      </Box>

      {products && products.length > 0 ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('productName')}</TableCell>
                <TableCell>{t('category')}</TableCell>
                <TableCell>{t('price')}</TableCell>
                <TableCell>{t('weight')}</TableCell>
                <TableCell>{t('originCountry')}</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body1" fontWeight="bold">
                        {product.name}
                      </Typography>
                      {product.description && (
                        <Typography variant="body2" color="text.secondary">
                          {product.description.substring(0, 50)}
                          {product.description.length > 50 ? '...' : ''}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>
                    {product.price} {product.currency}
                  </TableCell>
                  <TableCell>
                    {product.weight ? `${product.weight} kg` : '-'}
                  </TableCell>
                  <TableCell>{product.origin_country || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={product.is_active ? 'Activo' : 'Inactivo'}
                      color={product.is_active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(product)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(product)}
                      color="error"
                    >
                      <DeleteIcon />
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
            No hay productos registrados
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Comienza agregando tu primer producto para exportar
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setSelectedProduct(null);
              setDialogOpen(true);
            }}
          >
            {t('addProduct')}
          </Button>
        </Paper>
      )}

      {/* Product Dialog */}
      <ProductDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
        onSave={handleSave}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que deseas eliminar el producto "{productToDelete?.name}"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>
            {t('cancel')}
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            {t('delete')}
          </Button>
        </DialogActions>
      </Dialog>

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
          setSelectedProduct(null);
          setDialogOpen(true);
        }}
      >
        <AddIcon />
      </Fab>
    </Box>
  );
};

export default Products;