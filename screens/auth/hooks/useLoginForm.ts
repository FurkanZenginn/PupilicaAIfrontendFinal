import React from 'react';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { LoginFormData, LoginFormErrors } from '../types/auth.types';
import { authService } from '@/services/api';

export const useLoginForm = () => {
  const router = useRouter();
  const [formData, setFormData] = React.useState<LoginFormData>({
    email: '',
    password: '',
  });
  
  const [errors, setErrors] = React.useState<LoginFormErrors>({});
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  const setEmail = (email: string) => {
    setFormData(prev => ({ ...prev, email }));
    if (errors.email) {
      setErrors(prev => ({ ...prev, email: undefined }));
    }
  };

  const setPassword = (password: string) => {
    setFormData(prev => ({ ...prev, password }));
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: undefined }));
    }
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(prev => !prev);
  };

  const validateForm = (): boolean => {
    const newErrors: LoginFormErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'E-posta adresi gereklidir';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Geçerli bir e-posta adresi girin';
    }
    
    if (!formData.password.trim()) {
      newErrors.password = 'Şifre gereklidir';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Şifre en az 6 karakter olmalıdır';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    try {
      // Call actual API
      const response = await authService.login({
        email: formData.email,
        password: formData.password
      });
      
      if (response.user) {
        Alert.alert('Giriş', 'Giriş başarılı!');
        
        // Check if profile is completed
        if (response.user.profileCompleted) {
          // Navigate directly to tab navigation if profile completed
          router.push('/' as any);
        } else {
          // Navigate to onboarding to complete profile
          router.push('/user-onboarding');
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Handle different error types
      let errorMessage = 'Giriş yapılırken bir hata oluştu';
      
      if (error.statusCode === 401) {
        errorMessage = 'E-posta veya şifre hatalı';
      } else if (error.statusCode === 400) {
        errorMessage = 'Geçersiz giriş bilgileri';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Hata', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert('Google Giriş', 'Google ile giriş yapılıyor...');
  };

  const handleSignUp = () => {
    router.push('/register');
  };

  const isValid = formData.email.trim() !== '' && formData.password.trim() !== '';

  return {
    formData,
    errors,
    isPasswordVisible,
    isValid,
    isLoading,
    setEmail,
    setPassword,
    togglePasswordVisibility,
    validateForm,
    handleLogin,
    handleGoogleLogin,
    handleSignUp,
  };
};