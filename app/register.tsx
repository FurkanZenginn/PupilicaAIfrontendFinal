import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS, SHADOWS } from '@/constants/design-system';
import { authService } from '@/services/api';

// Components
import { RegisterForm, RegisterHeader } from '@/screens/auth/components';

export default function RegisterScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'E-posta adresi gereklidir';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Geçerli bir e-posta adresi girin';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Şifre gereklidir';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Şifre en az 6 karakter olmalıdır';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Şifre tekrarı gereklidir';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Şifreler eşleşmiyor';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Call actual API
      const response = await authService.register({
        email: formData.email,
        password: formData.password
      });
      
      if (response.user) {
        // Check if profile is completed
        if (response.user.profileCompleted) {
          Alert.alert(
            'Kayıt Başarılı', 
            'Hesabınız başarıyla oluşturuldu!',
            [{
              text: 'Tamam',
              onPress: () => {
                // Navigate directly to tab navigation (departments)
                router.push('/' as any);
              }
            }]
          );
        } else {
          Alert.alert(
            'Kayıt Başarılı', 
            'Hesabınız oluşturuldu! Lütfen profil bilgilerinizi tamamlayın.',
            [{
              text: 'Devam Et',
              onPress: () => {
                // Navigate to onboarding to complete profile
                router.push('/user-onboarding');
              }
            }]
          );
        }
      }
    } catch (error: any) {
      console.error('Register error:', error);
      
      // Handle different error types
      let errorMessage = 'Kayıt işlemi sırasında bir hata oluştu';
      
      if (error.statusCode === 409) {
        errorMessage = 'Bu e-posta adresi zaten kullanılıyor';
      } else if (error.statusCode === 400) {
        errorMessage = 'Geçersiz kayıt bilgileri';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Hata', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const isValid = Boolean(
    formData.email && 
    formData.password && 
    formData.confirmPassword && 
    formData.password === formData.confirmPassword
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.mainContent}>
          {/* Header */}
          <RegisterHeader 
            title="Hesap Oluşturun"
            subtitle="Tıp eğitim platformuna katılın ve AI destekli vaka çözümlerine başlayın."
            onBack={() => router.back()}
          />

          {/* Content Section */}
          <View style={styles.contentContainer}>
            <RegisterForm
              formData={formData}
              errors={errors}
              isPasswordVisible={isPasswordVisible}
              isConfirmPasswordVisible={isConfirmPasswordVisible}
              isValid={isValid}
              isLoading={isLoading}
              onEmailChange={(email) => setFormData(prev => ({ ...prev, email }))}
              onPasswordChange={(password) => setFormData(prev => ({ ...prev, password }))}
              onConfirmPasswordChange={(confirmPassword) => setFormData(prev => ({ ...prev, confirmPassword }))}
              onTogglePasswordVisibility={() => setIsPasswordVisible(!isPasswordVisible)}
              onToggleConfirmPasswordVisibility={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
              onRegister={handleRegister}
            />
          </View>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    justifyContent: 'center',
  },
});