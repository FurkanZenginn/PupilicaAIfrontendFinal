import React from 'react';
import { View, StyleSheet, ScrollView, Pressable, ActivityIndicator, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/design-system';

// Components
import {
  CaseHeader,
  MedicalReport,
  SymptomsList,
  VitalSigns,
  AIAnalysis,
  CaseActions,
  ProgressIndicator,
  AIChatModal  // Yeni eklenen
} from './components';

// Hooks
import { useCaseData } from './hooks';

export default function CaseScreen() {
  const router = useRouter();
  const { deptId } = useLocalSearchParams();
  
  const {
    caseData,
    isLoading,
    error,
    selectedSymptoms,
    aiAnalysis,
    confidenceScore,
    handleSymptomSelect,
    handleAiAnalysis,
    handleStartDiagnosis,
    handlePharmacyConsult,
    reloadCase
  } = useCaseData(deptId as string);

  const [isAIChatVisible, setIsAIChatVisible] = React.useState(false);

  const handleAIChat = () => {
    setIsAIChatVisible(true);
  };

  const handleCloseAIChat = () => {
    setIsAIChatVisible(false);
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Vaka yükleniyor...</Text>
      </View>
    );
  }

  // Error state or no data
  if (error || !caseData) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <StatusBar style="dark" />
        <MaterialCommunityIcons name="alert-circle" size={48} color={COLORS.error} />
        <Text style={styles.errorText}>{error || 'Vaka yüklenemedi'}</Text>
        <Pressable style={styles.retryButton} onPress={reloadCase}>
          <Text style={styles.retryButtonText}>Tekrar Dene</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
        </Pressable>
        <CaseHeader 
          title={caseData.title}
          difficulty={caseData.difficulty}
          onAiAnalysis={handleAiAnalysis}
        />
      </View>

      <ScrollView style={styles.content}>
        {/* Medical Report */}
        <MedicalReport medicalReport={caseData.medicalReport} />

        {/* Symptoms */}
        <SymptomsList 
          symptoms={caseData.symptoms}
          selectedSymptoms={selectedSymptoms}
          onSymptomSelect={handleSymptomSelect}
        />

        {/* AI Analysis */}
        <AIAnalysis 
          isAnalyzing={aiAnalysis}
          confidenceScore={confidenceScore}
          insights={caseData.aiInsights}
        />

        {/* Action Buttons */}
        <CaseActions 
          selectedSymptomsCount={selectedSymptoms.length}
          onStartDiagnosis={handleStartDiagnosis}
          onPharmacyConsult={handlePharmacyConsult}
          onAIChat={handleAIChat}
        />
        
        {/* Progress Indicator */}
        <ProgressIndicator 
          selectedCount={selectedSymptoms.length}
          totalCount={caseData.symptoms.length}
        />
      </ScrollView>

      {/* AI Chat Modal */}
      <AIChatModal
        visible={isAIChatVisible}
        onClose={handleCloseAIChat}
        caseId={caseData.id}
        selectedSymptoms={selectedSymptoms}
        medicalReport={caseData.medicalReport}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSizes.md,
    color: COLORS.textMuted,
  },
  errorText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSizes.md,
    color: COLORS.error,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 8,
  },
  retryButtonText: {
    color: COLORS.cardBackground,
    fontSize: TYPOGRAPHY.fontSizes.md,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 50,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.cardBackground,
  },
  backButton: {
    padding: SPACING.sm,
    marginRight: SPACING.sm,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
});