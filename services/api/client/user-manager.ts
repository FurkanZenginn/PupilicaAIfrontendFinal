/**
 * User Manager
 * Handles user data storage and retrieval
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { User } from '../types/api-types';

const USER_STORAGE_KEYS = {
  USER_DATA: 'user_data',
} as const;

export class UserManager {
  private useSecureStore: boolean;

  constructor() {
    // Use SecureStore on device, AsyncStorage on web/simulator
    // Check if we're on a platform that supports SecureStore
    this.useSecureStore = typeof SecureStore.setItemAsync === 'function';
  }

  /**
   * Store user data
   */
  async setUserData(userData: User): Promise<void> {
    try {
      const userDataString = JSON.stringify(userData);

      if (this.useSecureStore) {
        await SecureStore.setItemAsync(USER_STORAGE_KEYS.USER_DATA, userDataString);
      } else {
        await AsyncStorage.setItem(USER_STORAGE_KEYS.USER_DATA, userDataString);
      }

      if (__DEV__) {
        console.log('👤 User data stored successfully');
      }
    } catch (error) {
      if (__DEV__) {
        console.error('❌ Failed to store user data:', error);
      }
      throw new Error('Failed to store user data');
    }
  }

  /**
   * Get stored user data
   */
  async getUserData(): Promise<User | null> {
    try {
      let userDataString: string | null = null;

      if (this.useSecureStore) {
        userDataString = await SecureStore.getItemAsync(USER_STORAGE_KEYS.USER_DATA);
      } else {
        userDataString = await AsyncStorage.getItem(USER_STORAGE_KEYS.USER_DATA);
      }

      if (!userDataString) {
        return null;
      }

      const userData = JSON.parse(userDataString) as User;
      
      if (__DEV__) {
        console.log('👤 User data retrieved successfully');
      }
      
      return userData;
    } catch (error) {
      if (__DEV__) {
        console.error('❌ Failed to get user data:', error);
      }
      return null;
    }
  }

  /**
   * Update user data
   */
  async updateUserData(updates: Partial<User>): Promise<User | null> {
    try {
      const currentUserData = await this.getUserData();
      if (!currentUserData) {
        return null;
      }

      const updatedUserData: User = {
        ...currentUserData,
        ...updates,
        updatedAt: new Date().toISOString()
      };

      await this.setUserData(updatedUserData);
      return updatedUserData;
    } catch (error) {
      if (__DEV__) {
        console.error('❌ Failed to update user data:', error);
      }
      return null;
    }
  }

  /**
   * Clear user data
   */
  async clearUserData(): Promise<void> {
    try {
      if (this.useSecureStore) {
        await SecureStore.deleteItemAsync(USER_STORAGE_KEYS.USER_DATA).catch(() => {});
      } else {
        await AsyncStorage.removeItem(USER_STORAGE_KEYS.USER_DATA);
      }

      if (__DEV__) {
        console.log('👤 User data cleared successfully');
      }
    } catch (error) {
      if (__DEV__) {
        console.error('❌ Failed to clear user data:', error);
      }
      throw new Error('Failed to clear user data');
    }
  }
}