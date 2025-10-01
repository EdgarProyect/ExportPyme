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
  Badge,
} from 'react-native-paper';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { exportsAPI } from '../services/api';
import { theme } from '../theme/theme';
import ExportDialog from '../components/ExportDialog';

const ExportsScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedExport, setSelectedExport] = useState(null);
  const queryClient = useQueryClient();

  // Fetch exports
  const {
    data: exports,
    isLoading,
    refetch,
  } = useQuery('exports', exportsAPI.getAll);

  const handleAddExport = () => {
    setSelectedExport(null);
    setDialogVisible(true);
  };

  const handleEditExport = (exportItem) => {
    setSelectedExport(exportItem);
    setDialogVisible(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return theme.colors.warning;
      case 'in_progress':
        return theme.colors.info;
      case 'completed':
        return theme.colors.success;
      case 'cancelled':
        return theme.colors.error;
      default:
        return theme.colors.disabled;
    }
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

  // Filter exports based on search query
  const filteredExports = React.useMemo(() => {
    if (!exports?.data) return [];
    
    if (!searchQuery) return exports.data;
    
    return exports.data.filter(exportItem =>
      exportItem.destination_country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exportItem.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exportItem.id.toString().includes(searchQuery)
    );
  }, [exports, searchQuery]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Paragraph style={styles.loadingText}>Cargando exportaciones...</Paragraph>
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
            placeholder="Buscar exportaciones..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
          />

          {/* Exports List */}
          {filteredExports.length > 0 ? (
            <Card style={styles.card}>
              <Card.Content>
                <Title style={styles.cardTitle}>
                  Exportaciones ({filteredExports.length})
                </Title>
                {filteredExports.map((exportItem, index) => (
                  <View key={exportItem.id}>
                    <List.Item
                      title={`Exportación #${exportItem.id}`}
                      description={
                        <View>
                          <Paragraph>
                            Destino: {exportItem.destination_country}
                          </Paragraph>
                          <Paragraph>
                            Fecha: {formatDate(exportItem.created_at)}
                          </Paragraph>
                          <View style={styles.exportInfo}>
                            <Chip
                              mode="outlined"
                              compact
                              style={[
                                styles.statusChip,
                                { borderColor: getStatusColor(exportItem.status) }
                              ]}
                              textStyle={{ color: getStatusColor(exportItem.status) }}
                            >
                              {getStatusText(exportItem.status)}
                            </Chip>
                            <Paragraph style={styles.valueText}>
                              {formatCurrency(exportItem.total_value)}
                            </Paragraph>
                          </View>
                          {exportItem.items && exportItem.items.length > 0 && (
                            <View style={styles.itemsInfo}>
                              <Badge size={20} style={styles.itemsBadge}>
                                {exportItem.items.length}
                              </Badge>
                              <Paragraph style={styles.itemsText}>
                                {exportItem.items.length === 1 ? 'producto' : 'productos'}
                              </Paragraph>
                            </View>
                          )}
                        </View>
                      }
                      left={(props) => (
                        <List.Icon
                          {...props}
                          icon="airplane"
                          color={theme.colors.primary}
                        />
                      )}
                      right={(props) => (
                        <View style={styles.actionButtons}>
                          <Button
                            mode="text"
                            compact
                            onPress={() => handleEditExport(exportItem)}
                            icon="pencil"
                          >
                            Ver/Editar
                          </Button>
                        </View>
                      )}
                    />
                    {index < filteredExports.length - 1 && <Divider />}
                  </View>
                ))}
              </Card.Content>
            </Card>
          ) : (
            <Card style={styles.card}>
              <Card.Content>
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="airplane-outline"
                    size={64}
                    color={theme.colors.disabled}
                  />
                  <Title style={styles.emptyTitle}>No hay exportaciones</Title>
                  <Paragraph style={styles.emptyText}>
                    {searchQuery
                      ? 'No se encontraron exportaciones que coincidan con tu búsqueda'
                      : 'Comienza creando tu primera exportación'}
                  </Paragraph>
                  {!searchQuery && (
                    <Button
                      mode="contained"
                      onPress={handleAddExport}
                      style={styles.emptyButton}
                      icon="plus"
                    >
                      Nueva Exportación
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
        onPress={handleAddExport}
        label="Nueva Exportación"
      />

      {/* Export Dialog */}
      <ExportDialog
        visible={dialogVisible}
        onDismiss={() => setDialogVisible(false)}
        exportData={selectedExport}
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
  exportInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  statusChip: {
    alignSelf: 'flex-start',
  },
  valueText: {
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  itemsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  itemsBadge: {
    backgroundColor: theme.colors.primary,
    marginRight: 8,
  },
  itemsText: {
    fontSize: 12,
    color: theme.colors.text,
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

export default ExportsScreen;