import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS, SHADOWS } from '@/constants/design-system';
import { MedicalReport as MedicalReportType } from '../types/case.types';

interface MedicalReportProps {
  medicalReport: MedicalReportType;
}

type TabType = 'overview' | 'history' | 'medications' | 'social';

export const MedicalReport: React.FC<MedicalReportProps> = ({ medicalReport }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderTabButton = (tab: TabType, label: string, icon: string) => (
    <Pressable
      style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
      onPress={() => setActiveTab(tab)}
    >
      <MaterialCommunityIcons 
        name={icon as any} 
        size={16} 
        color={activeTab === tab ? COLORS.primary : COLORS.textMuted} 
      />
      <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
        {label}
      </Text>
    </Pressable>
  );

  const renderOverview = () => (
    <View style={styles.tabContent}>
      {/* Hospital Header */}
      <View style={styles.hospitalHeader}>
        <MaterialCommunityIcons name="hospital-building" size={24} color={COLORS.primary} />
        <View style={styles.hospitalInfo}>
          <Text style={styles.hospitalName}>{medicalReport.hospitalInfo.name}</Text>
          <Text style={styles.departmentName}>{medicalReport.hospitalInfo.department}</Text>
          <Text style={styles.reportDate}>{formatDate(medicalReport.hospitalInfo.date)}</Text>
        </View>
      </View>

      {/* Patient Info Section */}
      <View style={styles.patientSection}>
        <View style={styles.patientHeader}>
          <View style={styles.patientPhotoContainer}>
            {medicalReport.patientPhoto ? (
              <Image source={{ uri: medicalReport.patientPhoto }} style={styles.patientPhoto} />
            ) : (
              <View style={styles.patientPhotoPlaceholder}>
                <MaterialCommunityIcons name="account" size={40} color={COLORS.textMuted} />
              </View>
            )}
          </View>
          <View style={styles.patientBasicInfo}>
            <Text style={styles.patientId}>Hasta No: {medicalReport.patientId}</Text>
            <Text style={styles.patientName}>Yaş: {medicalReport.patient.age}</Text>
            <Text style={styles.patientDetail}>Cinsiyet: {medicalReport.patient.gender}</Text>
            <Text style={styles.patientDetail}>Boy: {medicalReport.patient.height}</Text>
            <Text style={styles.patientDetail}>Kilo: {medicalReport.patient.weight}</Text>
          </View>
        </View>
      </View>

      {/* Chief Complaint */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="clipboard-text" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Ana Şikayet</Text>
        </View>
        <Text style={styles.sectionContent}>{medicalReport.chiefComplaint}</Text>
      </View>

      {/* Present Illness */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="text-long" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Mevcut Hastalık Öyküsü</Text>
        </View>
        <Text style={styles.sectionContent}>{medicalReport.presentIllness}</Text>
      </View>

      {/* Vital Signs */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="heart-pulse" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Vital Bulgular</Text>
        </View>
        <View style={styles.vitalsGrid}>
          <View style={styles.vitalItem}>
            <Text style={styles.vitalLabel}>Tansiyon</Text>
            <Text style={styles.vitalValue}>{medicalReport.vitals.bp}</Text>
          </View>
          <View style={styles.vitalItem}>
            <Text style={styles.vitalLabel}>Nabız</Text>
            <Text style={styles.vitalValue}>{medicalReport.vitals.hr}</Text>
          </View>
          <View style={styles.vitalItem}>
            <Text style={styles.vitalLabel}>Ateş</Text>
            <Text style={styles.vitalValue}>{medicalReport.vitals.temp}</Text>
          </View>
          <View style={styles.vitalItem}>
            <Text style={styles.vitalLabel}>SpO2</Text>
            <Text style={styles.vitalValue}>{medicalReport.vitals.spo2}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderHistory = () => (
    <View style={styles.tabContent}>
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="history" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Tıbbi Geçmiş</Text>
        </View>
        {medicalReport.medicalHistory.length > 0 ? (
          medicalReport.medicalHistory.map((item, index) => (
            <View key={index} style={styles.historyItem}>
              <MaterialCommunityIcons name="circle-small" size={16} color={COLORS.textMuted} />
              <Text style={styles.historyText}>{item}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noDataText}>Bilinen tıbbi geçmiş yok</Text>
        )}
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="alert-circle" size={20} color={COLORS.error} />
          <Text style={styles.sectionTitle}>Alerjiler</Text>
        </View>
        {medicalReport.allergies.length > 0 ? (
          medicalReport.allergies.map((allergy, index) => (
            <View key={index} style={styles.allergyItem}>
              <MaterialCommunityIcons name="alert" size={16} color={COLORS.error} />
              <Text style={styles.allergyText}>{allergy}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noDataText}>Bilinen alerji yok</Text>
        )}
      </View>
    </View>
  );

  const renderMedications = () => (
    <View style={styles.tabContent}>
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="pill" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Kullandığı İlaçlar</Text>
        </View>
        {medicalReport.medications.length > 0 ? (
          medicalReport.medications.map((medication, index) => (
            <View key={index} style={styles.medicationItem}>
              <MaterialCommunityIcons name="medication" size={16} color={COLORS.primary} />
              <Text style={styles.medicationText}>{medication}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noDataText}>Düzenli kullandığı ilaç yok</Text>
        )}
      </View>
    </View>
  );

  const renderSocial = () => (
    <View style={styles.tabContent}>
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="account-group" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Sosyal Öykü</Text>
        </View>
        <View style={styles.socialGrid}>
          <View style={styles.socialItem}>
            <MaterialCommunityIcons 
              name="smoking" 
              size={20} 
              color={medicalReport.socialHistory.smoking ? COLORS.error : COLORS.success} 
            />
            <Text style={styles.socialLabel}>Sigara</Text>
            <Text style={[styles.socialValue, { color: medicalReport.socialHistory.smoking ? COLORS.error : COLORS.success }]}>
              {medicalReport.socialHistory.smoking ? 'Evet' : 'Hayır'}
            </Text>
          </View>
          <View style={styles.socialItem}>
            <MaterialCommunityIcons 
              name="glass-wine" 
              size={20} 
              color={medicalReport.socialHistory.alcohol ? COLORS.warning : COLORS.success} 
            />
            <Text style={styles.socialLabel}>Alkol</Text>
            <Text style={[styles.socialValue, { color: medicalReport.socialHistory.alcohol ? COLORS.warning : COLORS.success }]}>
              {medicalReport.socialHistory.alcohol ? 'Evet' : 'Hayır'}
            </Text>
          </View>
        </View>
        {medicalReport.socialHistory.other && (
          <View style={styles.otherSocialInfo}>
            <Text style={styles.otherSocialLabel}>Diğer:</Text>
            <Text style={styles.otherSocialText}>{medicalReport.socialHistory.other}</Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'history': return renderHistory();
      case 'medications': return renderMedications();
      case 'social': return renderSocial();
      default: return renderOverview();
    }
  };

  return (
    <View style={styles.container}>
      {/* Report Header */}
      <View style={styles.reportHeader}>
        <MaterialCommunityIcons name="file-document" size={24} color={COLORS.primary} />
        <Text style={styles.reportTitle}>Hasta Raporu</Text>
        <Text style={styles.doctorName}>Dr. {medicalReport.hospitalInfo.doctorName}</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {renderTabButton('overview', 'Genel', 'account-details')}
        {renderTabButton('history', 'Geçmiş', 'history')}
        {renderTabButton('medications', 'İlaçlar', 'pill')}
        {renderTabButton('social', 'Sosyal', 'account-group')}
      </View>

      {/* Tab Content */}
      {renderTabContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.medium,
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.primary + '10',
    borderTopLeftRadius: BORDER_RADIUS.medium,
    borderTopRightRadius: BORDER_RADIUS.medium,
  },
  reportTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.primary,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  doctorName: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    marginHorizontal: SPACING.xs,
    borderRadius: BORDER_RADIUS.small,
    backgroundColor: COLORS.cardBackground,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  tabText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
  },
  tabContent: {
    padding: SPACING.lg,
  },
  hospitalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.primary + '05',
    borderRadius: BORDER_RADIUS.small,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  hospitalInfo: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  hospitalName: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.text,
  },
  departmentName: {
    fontSize: TYPOGRAPHY.fontSizes.md,
    color: COLORS.textMuted,
    marginVertical: SPACING.xs,
  },
  reportDate: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textMuted,
  },
  patientSection: {
    marginBottom: SPACING.lg,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  patientPhotoContainer: {
    marginRight: SPACING.md,
  },
  patientPhoto: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.medium,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  patientPhotoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.medium,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientBasicInfo: {
    flex: 1,
  },
  patientId: {
    fontSize: TYPOGRAPHY.fontSizes.md,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  patientName: {
    fontSize: TYPOGRAPHY.fontSizes.md,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  patientDetail: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  sectionCard: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.small,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.md,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.text,
    marginLeft: SPACING.sm,
  },
  sectionContent: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  vitalItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.cardBackground,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.small,
    alignItems: 'center',
  },
  vitalLabel: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  vitalValue: {
    fontSize: TYPOGRAPHY.fontSizes.md,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.primary,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  historyText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.text,
    marginLeft: SPACING.xs,
    flex: 1,
  },
  allergyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    padding: SPACING.xs,
    backgroundColor: COLORS.error + '10',
    borderRadius: BORDER_RADIUS.small,
  },
  allergyText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.error,
    marginLeft: SPACING.xs,
    flex: 1,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  medicationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    padding: SPACING.xs,
    backgroundColor: COLORS.primary + '10',
    borderRadius: BORDER_RADIUS.small,
  },
  medicationText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    flex: 1,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  socialGrid: {
    gap: SPACING.md,
  },
  socialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.small,
  },
  socialLabel: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.text,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  socialValue: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
  },
  otherSocialInfo: {
    marginTop: SPACING.md,
    padding: SPACING.sm,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.small,
  },
  otherSocialLabel: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  otherSocialText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textMuted,
  },
  noDataText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: SPACING.md,
  },
});