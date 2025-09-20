import React from 'react';
import { authService } from '@/services/api';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

export interface FormData {
  firstName: string;
  lastName: string;
  schoolName: string;
  department: string;
}

const initialFormData: FormData = {
  firstName: '',
  lastName: '',
  schoolName: '',
  department: ''
};

export const useOnboardingForm = () => {
  const router = useRouter();
  const [formData, setFormData] = React.useState<FormData>(initialFormData);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = React.useState(false);

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.firstName.trim()) {
          newErrors.firstName = 'Ad gerekli';
        }
        if (!formData.lastName.trim()) {
          newErrors.lastName = 'Soyad gerekli';
        }
        break;
      case 2:
        if (!formData.schoolName.trim()) {
          newErrors.schoolName = 'Okul adı gerekli';
        }
        if (!formData.department.trim()) {
          newErrors.department = 'Bölüm gerekli';
        }
        break;
      case 3:
        // Step 3 validation removed - no longer needed
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setErrors({});
  };

  const submitProfile = async (): Promise<boolean> => {
    if (!validateStep(1) || !validateStep(2)) {
      return false;
    }

    setIsLoading(true);
    try {
      const response = await authService.completeProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        schoolName: formData.schoolName,
        department: formData.department
      });

      if (response.user) {
        Alert.alert(
          'Profil Tamamlandı',
          'Profil bilgileriniz başarıyla kaydedildi!',
          [{
            text: 'Tamam',
            onPress: () => {
              // Navigate to tab navigation (departments screen)
              // Use replace with reset to clear navigation stack
              router.replace('/(tabs)' as any);
            }
          }]
        );
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Profile completion error:', error);
      
      let errorMessage = 'Profil tamamlanırken bir hata oluştu';
      if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Hata', errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    formData,
    errors,
    isLoading,
    updateFormData,
    validateStep,
    resetForm,
    submitProfile
  };
};
