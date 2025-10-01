import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  TextInput,
  ActivityIndicator,
  Avatar,
  Divider,
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme/theme';

const ProfileScreen = () => {
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { user, logout, updateUser } = useAuth();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      email: user?.email || '',
      company: user?.company || '',
    },
  });

  React.useEffect(() => {
    if (user) {
      reset({
        full_name: user.full_name || '',
        email: user.email || '',
        company: user.company || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await updateUser(data);
      if (result.success) {
        Alert.alert('Éxito', 'Perfil actualizado correctamente');
        setIsEditing(false);
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Error al actualizar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const handleCancel = () => {
    reset({
      full_name: user?.full_name || '',
      email: user?.email || '',
      company: user?.company || '',
    });
    setIsEditing(false);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Profile Header */}
        <Card style={styles.headerCard}>
          <Card.Content style={styles.headerContent}>
            <Avatar.Text
              size={80}
              label={getInitials(user?.full_name)}
              style={styles.avatar}
            />
            <Title style={styles.userName}>{user?.full_name}</Title>
            <Paragraph style={styles.userEmail}>{user?.email}</Paragraph>
            <Paragraph style={styles.userCompany}>{user?.company}</Paragraph>
          </Card.Content>
        </Card>

        {/* Profile Information */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <Title style={styles.cardTitle}>Información del Perfil</Title>
              {!isEditing && (
                <Button
                  mode="outlined"
                  compact
                  onPress={() => setIsEditing(true)}
                  icon="pencil"
                >
                  Editar
                </Button>
              )}
            </View>

            {isEditing ? (
              <View>
                <Controller
                  control={control}
                  name="full_name"
                  rules={{
                    required: 'El nombre completo es requerido',
                    minLength: {
                      value: 2,
                      message: 'El nombre debe tener al menos 2 caracteres',
                    },
                  }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      label="Nombre Completo *"
                      mode="outlined"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={!!errors.full_name}
                      style={styles.input}
                    />
                  )}
                />
                {errors.full_name && (
                  <Paragraph style={styles.errorText}>
                    {errors.full_name.message}
                  </Paragraph>
                )}

                <Controller
                  control={control}
                  name="email"
                  rules={{
                    required: 'El email es requerido',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Email inválido',
                    },
                  }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      label="Email *"
                      mode="outlined"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={!!errors.email}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={styles.input}
                    />
                  )}
                />
                {errors.email && (
                  <Paragraph style={styles.errorText}>
                    {errors.email.message}
                  </Paragraph>
                )}

                <Controller
                  control={control}
                  name="company"
                  rules={{
                    required: 'La empresa es requerida',
                  }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      label="Empresa *"
                      mode="outlined"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={!!errors.company}
                      style={styles.input}
                    />
                  )}
                />
                {errors.company && (
                  <Paragraph style={styles.errorText}>
                    {errors.company.message}
                  </Paragraph>
                )}

                <View style={styles.editActions}>
                  <Button
                    mode="outlined"
                    onPress={handleCancel}
                    disabled={loading}
                    style={styles.actionButton}
                  >
                    Cancelar
                  </Button>
                  <Button
                    mode="contained"
                    onPress={handleSubmit(onSubmit)}
                    disabled={loading}
                    style={styles.actionButton}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      'Guardar'
                    )}
                  </Button>
                </View>
              </View>
            ) : (
              <View>
                <View style={styles.infoRow}>
                  <Paragraph style={styles.infoLabel}>Nombre Completo:</Paragraph>
                  <Paragraph style={styles.infoValue}>{user?.full_name}</Paragraph>
                </View>
                <Divider style={styles.divider} />
                
                <View style={styles.infoRow}>
                  <Paragraph style={styles.infoLabel}>Email:</Paragraph>
                  <Paragraph style={styles.infoValue}>{user?.email}</Paragraph>
                </View>
                <Divider style={styles.divider} />
                
                <View style={styles.infoRow}>
                  <Paragraph style={styles.infoLabel}>Empresa:</Paragraph>
                  <Paragraph style={styles.infoValue}>{user?.company}</Paragraph>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Account Actions */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Configuración de Cuenta</Title>
            
            <Button
              mode="outlined"
              onPress={handleLogout}
              icon="logout"
              style={styles.logoutButton}
              textColor={theme.colors.error}
            >
              Cerrar Sesión
            </Button>
          </Card.Content>
        </Card>

        {/* App Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Información de la App</Title>
            
            <View style={styles.infoRow}>
              <Paragraph style={styles.infoLabel}>Versión:</Paragraph>
              <Paragraph style={styles.infoValue}>1.0.0</Paragraph>
            </View>
            <Divider style={styles.divider} />
            
            <View style={styles.infoRow}>
              <Paragraph style={styles.infoLabel}>Desarrollado por:</Paragraph>
              <Paragraph style={styles.infoValue}>ExportPyme Team</Paragraph>
            </View>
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
  headerCard: {
    marginBottom: 16,
    elevation: 2,
  },
  headerContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    backgroundColor: theme.colors.primary,
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: 4,
  },
  userCompany: {
    fontSize: 14,
    color: theme.colors.disabled,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    color: theme.colors.primary,
  },
  input: {
    marginBottom: 8,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    marginBottom: 8,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  infoValue: {
    color: theme.colors.text,
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  divider: {
    marginVertical: 8,
  },
  logoutButton: {
    marginTop: 8,
    borderColor: theme.colors.error,
  },
});

export default ProfileScreen;