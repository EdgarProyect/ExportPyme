import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  List,
  Divider,
  ActivityIndicator,
  Surface,
} from 'react-native-paper';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { productsAPI, exportsAPI } from '../services/api';
import { theme } from '../theme/theme';

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();

  // Fetch dashboard data
  const {
    data: products,
    isLoading: productsLoading,
    refetch: refetchProducts,
  } = useQuery('products', productsAPI.getAll);

  const {
    data: exports,
    isLoading: exportsLoading,
    refetch: refetchExports,
  } = useQuery('exports', exportsAPI.getAll);

  const isLoading = productsLoading || exportsLoading;

  const onRefresh = () => {
    refetchProducts();
    refetchExports();
  };

  // Calculate statistics
  const stats = React.useMemo(() => {
    const productsData = products?.data || [];
    const exportsData = exports?.data || [];

    const totalProducts = productsData.filter(p => !p.is_deleted).length;
    const totalExports = exportsData.length;
    const totalValue = exportsData.reduce((sum, exp) => sum + (exp.total_value || 0), 0);
    const recentExports = exportsData
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5);

    return {
      totalProducts,
      totalExports,
      totalValue,
      recentExports,
    };
  }, [products, exports]);

  const StatCard = ({ title, value, icon, color = theme.colors.primary }) => (
    <Surface style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statContent}>
        <View style={styles.statText}>
          <Paragraph style={styles.statTitle}>{title}</Paragraph>
          <Title style={[styles.statValue, { color }]}>{value}</Title>
        </View>
        <Ionicons name={icon} size={32} color={color} />
      </View>
    </Surface>
  );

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

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Paragraph style={styles.loadingText}>Cargando dashboard...</Paragraph>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        {/* Welcome Section */}
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <Title style={styles.welcomeTitle}>
              ¡Bienvenido, {user?.full_name}!
            </Title>
            <Paragraph style={styles.welcomeText}>
              Aquí tienes un resumen de tu actividad de exportación
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Total Productos"
            value={stats.totalProducts}
            icon="cube-outline"
            color={theme.colors.primary}
          />
          <StatCard
            title="Total Exportaciones"
            value={stats.totalExports}
            icon="airplane-outline"
            color={theme.colors.success}
          />
          <StatCard
            title="Valor Total"
            value={formatCurrency(stats.totalValue)}
            icon="cash-outline"
            color={theme.colors.warning}
          />
        </View>

        {/* Quick Actions */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Acciones Rápidas</Title>
            <View style={styles.actionsContainer}>
              <Button
                mode="contained"
                icon="plus"
                onPress={() => navigation.navigate('Products')}
                style={styles.actionButton}
              >
                Nuevo Producto
              </Button>
              <Button
                mode="outlined"
                icon="airplane"
                onPress={() => navigation.navigate('Exports')}
                style={styles.actionButton}
              >
                Nueva Exportación
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Recent Exports */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Exportaciones Recientes</Title>
            {stats.recentExports.length > 0 ? (
              stats.recentExports.map((exportItem, index) => (
                <View key={exportItem.id}>
                  <List.Item
                    title={`Exportación #${exportItem.id}`}
                    description={`${formatDate(exportItem.created_at)} - ${formatCurrency(exportItem.total_value)}`}
                    left={(props) => (
                      <List.Icon {...props} icon="airplane" color={theme.colors.primary} />
                    )}
                    right={(props) => (
                      <List.Icon {...props} icon="chevron-right" />
                    )}
                    onPress={() => navigation.navigate('Exports')}
                  />
                  {index < stats.recentExports.length - 1 && <Divider />}
                </View>
              ))
            ) : (
              <Paragraph style={styles.emptyText}>
                No hay exportaciones recientes
              </Paragraph>
            )}
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: 16,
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
  welcomeCard: {
    marginBottom: 16,
    elevation: 2,
  },
  welcomeTitle: {
    color: theme.colors.primary,
    marginBottom: 8,
  },
  welcomeText: {
    color: theme.colors.text,
  },
  statsContainer: {
    marginBottom: 16,
  },
  statCard: {
    marginBottom: 12,
    padding: 16,
    elevation: 2,
    borderLeftWidth: 4,
    borderRadius: theme.roundness,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statText: {
    flex: 1,
  },
  statTitle: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    color: theme.colors.primary,
    marginBottom: 16,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.disabled,
    fontStyle: 'italic',
    marginTop: 16,
  },
});

export default DashboardScreen;