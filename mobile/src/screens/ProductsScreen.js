import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  List,
  Divider,
  ActivityIndicator,
  FAB,
  Searchbar,
  Chip,
} from 'react-native-paper';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { productsAPI } from '../services/api';
import { theme } from '../theme/theme';
import ProductDialog from '../components/ProductDialog';

const ProductsScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const queryClient = useQueryClient();

  // Fetch products
  const {
    data: products,
    isLoading,
    refetch,
  } = useQuery('products', productsAPI.getAll);

  // Delete product mutation
  const deleteProductMutation = useMutation(productsAPI.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('products');
      Alert.alert('Éxito', 'Producto eliminado correctamente');
    },
    onError: (error) => {
      Alert.alert('Error', error.response?.data?.detail || 'Error al eliminar producto');
    },
  });

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setDialogVisible(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setDialogVisible(true);
  };

  const handleDeleteProduct = (product) => {
    Alert.alert(
      'Confirmar Eliminación',
      `¿Estás seguro de que quieres eliminar el producto "${product.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteProductMutation.mutate(product.id),
        },
      ]
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Filter products based on search query
  const filteredProducts = React.useMemo(() => {
    if (!products?.data) return [];
    
    const activeProducts = products.data.filter(product => !product.is_deleted);
    
    if (!searchQuery) return activeProducts;
    
    return activeProducts.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Paragraph style={styles.loadingText}>Cargando productos...</Paragraph>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
      >
        <View style={styles.content}>
          {/* Search Bar */}
          <Searchbar
            placeholder="Buscar productos..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
          />

          {/* Products List */}
          {filteredProducts.length > 0 ? (
            <Card style={styles.card}>
              <Card.Content>
                <Title style={styles.cardTitle}>
                  Productos ({filteredProducts.length})
                </Title>
                {filteredProducts.map((product, index) => (
                  <View key={product.id}>
                    <List.Item
                      title={product.name}
                      description={
                        <View>
                          <Paragraph>{product.description}</Paragraph>
                          <View style={styles.productInfo}>
                            <Chip
                              mode="outlined"
                              compact
                              style={styles.categoryChip}
                            >
                              {product.category}
                            </Chip>
                            <Paragraph style={styles.priceText}>
                              {formatCurrency(product.price)}
                            </Paragraph>
                          </View>
                        </View>
                      }
                      left={(props) => (
                        <List.Icon
                          {...props}
                          icon="cube"
                          color={theme.colors.primary}
                        />
                      )}
                      right={(props) => (
                        <View style={styles.actionButtons}>
                          <Button
                            mode="text"
                            compact
                            onPress={() => handleEditProduct(product)}
                            icon="pencil"
                          >
                            Editar
                          </Button>
                          <Button
                            mode="text"
                            compact
                            onPress={() => handleDeleteProduct(product)}
                            icon="delete"
                            textColor={theme.colors.error}
                          >
                            Eliminar
                          </Button>
                        </View>
                      )}
                    />
                    {index < filteredProducts.length - 1 && <Divider />}
                  </View>
                ))}
              </Card.Content>
            </Card>
          ) : (
            <Card style={styles.card}>
              <Card.Content>
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="cube-outline"
                    size={64}
                    color={theme.colors.disabled}
                  />
                  <Title style={styles.emptyTitle}>No hay productos</Title>
                  <Paragraph style={styles.emptyText}>
                    {searchQuery
                      ? 'No se encontraron productos que coincidan con tu búsqueda'
                      : 'Comienza agregando tu primer producto'}
                  </Paragraph>
                  {!searchQuery && (
                    <Button
                      mode="contained"
                      onPress={handleAddProduct}
                      style={styles.emptyButton}
                      icon="plus"
                    >
                      Agregar Producto
                    </Button>
                  )}
                </View>
              </Card.Content>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={handleAddProduct}
        label="Nuevo Producto"
      />

      {/* Product Dialog */}
      <ProductDialog
        visible={dialogVisible}
        onDismiss={() => setDialogVisible(false)}
        product={selectedProduct}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 80, // Space for FAB
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 16,
    color: theme.colors.text,
  },
  searchBar: {
    marginBottom: 16,
    elevation: 2,
  },
  card: {
    elevation: 2,
  },
  cardTitle: {
    color: theme.colors.primary,
    marginBottom: 16,
  },
  productInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  categoryChip: {
    alignSelf: 'flex-start',
  },
  priceText: {
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  actionButtons: {
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    marginTop: 16,
    color: theme.colors.disabled,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.disabled,
    marginTop: 8,
    marginBottom: 24,
  },
  emptyButton: {
    marginTop: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
});

export default ProductsScreen;