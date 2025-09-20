import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Input } from '@/components/shared';
import { FacultySelector } from '@/components/shared/FacultySelector';
import { SPACING } from '@/constants/design-system';

interface FormFieldsProps {
  currentStep: number;
  formData: any;
  updateFormData: (field: string, value: string) => void;
  errors: Record<string, string>;
}

export const FormFields: React.FC<FormFieldsProps> = ({
  currentStep,
  formData,
  updateFormData,
  errors
}) => {
  const renderStepFields = () => {
    switch (currentStep) {
      case 1:
        return (
          <>
            <Input
              label="Adın"
              placeholder="Adınızı girin"
              value={formData.firstName}
              onChangeText={(value) => updateFormData('firstName', value)}
              icon="account"
              error={errors.firstName}
            />
            <Input
              label="Soyadın"
              placeholder="Soyadınızı girin"
              value={formData.lastName}
              onChangeText={(value) => updateFormData('lastName', value)}
              icon="account"
              error={errors.lastName}
            />
          </>
        );
      case 2:
        return (
          <>
            <Input
              label="Okul Adı"
              placeholder="Okulunuzun adını girin"
              value={formData.schoolName}
              onChangeText={(value) => updateFormData('schoolName', value)}
              icon="school"
              error={errors.schoolName}
            />
            <FacultySelector
              label="Bölüm"
              value={formData.department}
              onValueChange={(value) => updateFormData('department', value)}
              error={errors.department}
            />
          </>
        );
      case 3:
        return (
          <>
            {/* Step 3 fields removed - no longer needed */}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {renderStepFields()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
});