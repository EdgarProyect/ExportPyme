import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Dialog,
  Portal,
  TextInput,
  Button,
  Title,
  Paragraph,
  ActivityIndicator,
  List,
  Divider,
  Chip,
  Menu,
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { exportsAPI, productsAPI } from '../services/api';
import { theme } from '../theme/theme';

const ExportDialog = ({ visible, onDismiss, exportData }) => {
  const [loading, setLoading] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [showProductSelector, setShowProductSelector] = useState(false);
  const queryClient = useQueryClient();
  const isEditing = !!exportData;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      destination_country: '',
      status: 'pending',
    },
  });

  // Fetch products for selection
  const { data: products } = useQuery('products', productsAPI.getAll);

  // Reset form when exportData changes
  useEffect(() => {
    if (exportData) {
      reset({
        destination_country: exportData.destination_country || '',
        status: exportData.status || 'pending',
      });
      setSelectedProducts(exportData.items || []);
    } else {
      reset({
        destination_country: '',
        status: 'pending',
      });
      setSelectedProducts([]);
    }
  }, [exportData, reset]);

  // Create export mutation
  const createExportMutation = useMutation(exportsAPI.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('exports');
      Alert.alert('Éxito', 'Exportación creada correctamente');
      onDismiss();
      reset();
      setSelectedProducts([]);
    },
    onError: (error) => {
      Alert.alert('Error', error.response?.data?.detail || 'Error al crear exportación');
    },
  });

  // Update export mutation
  const updateExportMutation = useMutation(
    ({ id, data }) => exportsAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('exports');
        Alert.alert('Éxito', 'Exportación actualizada correctamente');
        onDismiss();
      },
      onError: (error) => {
        Alert.alert('Error', error.response?.data?.detail || 'Error al actualizar exportación');
      },
    }
  );

  const onSubmit = async (data) => {
    if (selectedProducts.length === 0) {
      Alert.alert('Error', 'Debes seleccionar al menos un producto');
      return;
    }

    setLoading(true);
    try {
      const exportPayload = {
        ...data,
        items: selectedProducts.map(item => ({
          product_id: item.product_id || item.id,
          quantity: item.quantity || 1,
        })),
      };

      if (isEditing) {
        updateExportMutation.mutate({ id: exportData.id, data: exportPayload });
      } else {
        createExportMutation.mutate(exportPayload);
      }
    } catch (error) {
      Alert.alert('Error', 'Error al procesar el formulario');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    setSelectedProducts([]);
    onDismiss();
  };

  const handleProductSelect = (product) => {
    const existingIndex = selectedProducts.findIndex(
      item => (item.product_id || item.id) === product.id
    );

    if (existingIndex >= 0) {
      // Remove product
      setSelectedProducts(prev => prev.filter((_, index) => index !== existingIndex));
    } else {
      // Add product
      setSelectedProducts(prev => [
        ...prev,
        {
          product_id: product.id,
          product: product,
          quantity: 1,
        },
      ]);
    }
  };

  const updateProductQuantity = (index, quantity) => {
    if (quantity < 1) return;
    
    setSelectedProducts(prev => 
      prev.map((item, i) => 
        i === index ? { ...item, quantity: parseInt(quantity) } : item
      )
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const calculateTotal = () => {
    return selectedProducts.reduce((total, item) => {
      const product = item.product || item;
      const price = product.price || 0;
      const quantity = item.quantity || 1;
      return total + (price * quantity);
    }, 0);
  };

  const availableProducts = products?.data?.filter(p => !p.is_deleted) || [];

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={handleCancel} style={styles.dialog}>
        <Dialog.Title>
          {isEditing ? 'Editar Exportación' : 'Nueva Exportación'}
        </Dialog.Title>
        
        <Dialog.ScrollArea>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Controller
              control={control}
              name="destination_country"
              rules={{
                required: 'El país de destino es requerido',
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="País de Destino *"
                  mode="outlined"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={!!errors.destination_country}
                  style={styles.input}
                />
              )}
            />
            {errors.destination_country && (
              <Paragraph style={styles.errorText}>
                {errors.destination_country.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="status"
              render={({ field: { onChange, value } }) => (
                <Menu
                  visible={false}
                  anchor={
                    <TextInput
                      label="Estado"
                      mode="outlined"
                      value={getStatusText(value)}
                      editable={false}
                      right={<TextInput.Icon icon="chevron-down" />}
                      style={styles.input}
                    />
                  }
                >
                  {/* Menu items would go here */}
                </Menu>
              )}
            />

            {/* Products Section */}
            <Title style={styles.sectionTitle}>Productos</Title>
            
            <Button
              mode="outlined"
              onPress={() => setShowProductSelector(!showProductSelector)}
              icon={showProductSelector ? "chevron-up" : "chevron-down"}
              style={styles.toggleButton}
            >
              {showProductSelector ? 'Ocultar Productos' : 'Seleccionar Productos'}
            </Button>

            {showProductSelector && (
              <View style={styles.productSelector}>
                {availableProducts.map((product) => {
                  const isSelected = selectedProducts.some(
                    item => (item.product_id || item.id) === product.id
                  );
                  
                  return (
                    <List.Item
                      key={product.id}
                      title={product.name}
                      description={`${product.category} - ${formatCurrency(product.price)}`}
                      left={(props) => (
                        <List.Icon
                          {...props}
                          icon={isSelected ? "checkbox-marked" : "checkbox-blank-outline"}
                          color={isSelected ? theme.colors.primary : theme.colors.disabled}
                        />
                      )}
                      onPress={() => handleProductSelect(product)}
                    />
                  );
                })}
              </View>
            )}

            {/* Selected Products */}
            {selectedProducts.length > 0 && (
              <View style={styles.selectedProducts}>
                <Title style={styles.sectionTitle}>Productos Seleccionados</Title>
                {selectedProducts.map((item, index) => {
                  const product = item.product || item;
                  return (
                    <View key={index} style={styles.selectedProductItem}>
                      <View style={styles.productInfo}>
                        <Paragraph style={styles.productName}>{product.name}</Paragraph>
                        <Paragraph style={styles.productPrice}>
                          {formatCurrency(product.price)}
                        </Paragraph>
                      </View>
                      <View style={styles.quantityContainer}>
                        <Button
                          mode="outlined"
                          compact
                          onPress={() => updateProductQuantity(index, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          -
                        </Button>
                        <Paragraph style={styles.quantityText}>{item.quantity}</Paragraph>
                        <Button
                          mode="outlined"
                          compact
                          onPress={() => updateProductQuantity(index, item.quantity + 1)}
                        >
                          +
                        </Button>
                      </View>
                    </View>
                  );
                })}
                
                <Divider style={styles.divider} />
                <View style={styles.totalContainer}>
                  <Title style={styles.totalText}>
                    Total: {formatCurrency(calculateTotal())}
                  </Title>
                </View>
              </View>
            )}
          </ScrollView>
        </Dialog.ScrollArea>

        <Dialog.Actions>
          <Button onPress={handleCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              isEditing ? 'Actualizar' : 'Crear'
            )}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

const getStatusText = (status) => {
  switch (status) {
    case 'pending':
      return 'Pendiente';
    case 'in_progress':
      return 'En Progreso';
    case 'completed':
      return 'Completada';
    case 'cancelled':
      return 'Cancelada';
    default:
      return status;
  }
};

const styles = StyleSheet.create({
  dialog: {
    maxHeight: '90%',
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  input: {
    marginBottom: 8,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    color: theme.colors.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  toggleButton: {
    marginBottom: 8,
  },
  productSelector: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.roundness,
    marginBottom: 16,
  },
  selectedProducts: {
    marginTop: 16,
  },
  selectedProductItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.roundness,
    marginBottom: 8,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontWeight: 'bold',
  },
  productPrice: {
    color: theme.colors.primary,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityText: {
    marginHorizontal: 12,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 16,
  },
  totalContainer: {
    alignItems: 'center',
  },
  totalText: {
    color: theme.colors.primary,
  },
});

export default ExportDialog;