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
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productsAPI } from '../services/api';
import { theme } from '../theme/theme';

const ProductDialog = ({ visible, onDismiss, product }) => {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const isEditing = !!product;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      description: '',
      category: '',
      price: '',
      weight: '',
      dimensions: '',
    },
  });

  // Reset form when product changes
  useEffect(() => {
    if (product) {
      reset({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        price: product.price?.toString() || '',
        weight: product.weight?.toString() || '',
        dimensions: product.dimensions || '',
      });
    } else {
      reset({
        name: '',
        description: '',
        category: '',
        price: '',
        weight: '',
        dimensions: '',
      });
    }
  }, [product, reset]);

  // Create product mutation
  const createProductMutation = useMutation(productsAPI.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('products');
      Alert.alert('Éxito', 'Producto creado correctamente');
      onDismiss();
      reset();
    },
    onError: (error) => {
      Alert.alert('Error', error.response?.data?.detail || 'Error al crear producto');
    },
  });

  // Update product mutation
  const updateProductMutation = useMutation(
    ({ id, data }) => productsAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        Alert.alert('Éxito', 'Producto actualizado correctamente');
        onDismiss();
      },
      onError: (error) => {
        Alert.alert('Error', error.response?.data?.detail || 'Error al actualizar producto');
      },
    }
  );

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Convert string values to numbers where needed
      const productData = {
        ...data,
        price: parseFloat(data.price),
        weight: data.weight ? parseFloat(data.weight) : null,
      };

      if (isEditing) {
        updateProductMutation.mutate({ id: product.id, data: productData });
      } else {
        createProductMutation.mutate(productData);
      }
    } catch (error) {
      Alert.alert('Error', 'Error al procesar el formulario');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    onDismiss();
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={handleCancel} style={styles.dialog}>
        <Dialog.Title>
          {isEditing ? 'Editar Producto' : 'Nuevo Producto'}
        </Dialog.Title>
        
        <Dialog.ScrollArea>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Controller
              control={control}
              name="name"
              rules={{
                required: 'El nombre es requerido',
                minLength: {
                  value: 2,
                  message: 'El nombre debe tener al menos 2 caracteres',
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Nombre del Producto *"
                  mode="outlined"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={!!errors.name}
                  style={styles.input}
                />
              )}
            />
            {errors.name && (
              <Paragraph style={styles.errorText}>
                {errors.name.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="description"
              rules={{
                required: 'La descripción es requerida',
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Descripción *"
                  mode="outlined"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={!!errors.description}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              )}
            />
            {errors.description && (
              <Paragraph style={styles.errorText}>
                {errors.description.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="category"
              rules={{
                required: 'La categoría es requerida',
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Categoría *"
                  mode="outlined"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={!!errors.category}
                  style={styles.input}
                />
              )}
            />
            {errors.category && (
              <Paragraph style={styles.errorText}>
                {errors.category.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="price"
              rules={{
                required: 'El precio es requerido',
                pattern: {
                  value: /^\d+(\.\d{1,2})?$/,
                  message: 'Ingresa un precio válido',
                },
                min: {
                  value: 0.01,
                  message: 'El precio debe ser mayor a 0',
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Precio (USD) *"
                  mode="outlined"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={!!errors.price}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              )}
            />
            {errors.price && (
              <Paragraph style={styles.errorText}>
                {errors.price.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="weight"
              rules={{
                pattern: {
                  value: /^\d+(\.\d{1,2})?$/,
                  message: 'Ingresa un peso válido',
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Peso (kg)"
                  mode="outlined"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={!!errors.weight}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              )}
            />
            {errors.weight && (
              <Paragraph style={styles.errorText}>
                {errors.weight.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="dimensions"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Dimensiones"
                  mode="outlined"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  placeholder="ej: 10x20x30 cm"
                  style={styles.input}
                />
              )}
            />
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
});

export default ProductDialog;