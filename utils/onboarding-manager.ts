/**
 * Onboarding Manager
 * Manages user onboarding state and navigation flow
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = 'user_onboarding_completed';

export class OnboardingManager {
  /**
   * Check if user has completed onboarding
   */
  static async hasCompletedOnboarding(): Promise<boolean> {
    try {
      const completed = await AsyncStorage.getItem(ONBOARDING_KEY);
      return completed === 'true';
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  }

  /**
   * Mark onboarding as completed
   */
  static async markOnboardingCompleted(): Promise<void> {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch (error) {
      console.error('Error marking onboarding as completed:', error);
    }
  }

  /**
   * Reset onboarding status (for testing purposes)
   */
  static async resetOnboarding(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ONBOARDING_KEY);
    } catch (error) {
      console.error('Error resetting onboarding:', error);
    }
  }

  /**
   * Get appropriate navigation target after authentication
   */
  static async getNavigationTarget(): Promise<string> {
    const hasCompleted = await this.hasCompletedOnboarding();
    return hasCompleted ? '/departments' : '/user-onboarding';
  }
}