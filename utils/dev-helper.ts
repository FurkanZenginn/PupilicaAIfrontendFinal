/**
 * Development Helper
 * Utilities for testing and development
 */

import { Alert } from 'react-native';
import { OnboardingManager } from './onboarding-manager';

export class DevHelper {
  /**
   * Show a development menu for testing onboarding flow
   * This can be triggered from a hidden button or gesture in development
   */
  static showDevMenu() {
    if (!__DEV__) return;

    Alert.alert(
      'Geliştirici Menüsü',
      'Test etmek istediğiniz özelliği seçin:',
      [
        {
          text: 'Onboarding\'i Sıfırla',
          onPress: async () => {
            await OnboardingManager.resetOnboarding();
            Alert.alert('Başarılı', 'Onboarding sıfırlandı. Artık yeniden onboarding gösterilecek.');
          }
        },
        {
          text: 'Onboarding Durumunu Kontrol Et',
          onPress: async () => {
            const completed = await OnboardingManager.hasCompletedOnboarding();
            Alert.alert(
              'Onboarding Durumu', 
              completed ? 'Onboarding tamamlanmış' : 'Onboarding tamamlanmamış'
            );
          }
        },
        {
          text: 'İptal',
          style: 'cancel'
        }
      ]
    );
  }

  /**
   * Reset all user data for testing
   */
  static async resetAllUserData() {
    if (!__DEV__) return;

    await OnboardingManager.resetOnboarding();
    // Add other reset operations here as needed
    Alert.alert('Başarılı', 'Tüm kullanıcı verisi sıfırlandı');
  }
}