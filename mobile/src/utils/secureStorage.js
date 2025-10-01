import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Web fallback for SecureStore
const isWeb = Platform.OS === 'web';

export const secureStorage = {
  async setItem(key, value) {
    try {
      if (isWeb) {
        // Use AsyncStorage for web as fallback
        return await AsyncStorage.setItem(key, value);
      } else {
        // Use SecureStore for native platforms
        return await SecureStore.setItemAsync(key, value);
      }
    } catch (error) {
      console.error('Error storing item:', error);
      throw error;
    }
  },

  async getItem(key) {
    try {
      if (isWeb) {
        // Use AsyncStorage for web as fallback
        return await AsyncStorage.getItem(key);
      } else {
        // Use SecureStore for native platforms
        return await SecureStore.getItemAsync(key);
      }
    } catch (error) {
      console.error('Error retrieving item:', error);
      return null;
    }
  },

  async removeItem(key) {
    try {
      if (isWeb) {
        // Use AsyncStorage for web as fallback
        return await AsyncStorage.removeItem(key);
      } else {
        // Use SecureStore for native platforms
        return await SecureStore.deleteItemAsync(key);
      }
    } catch (error) {
      console.error('Error removing item:', error);
      throw error;
    }
  },
};