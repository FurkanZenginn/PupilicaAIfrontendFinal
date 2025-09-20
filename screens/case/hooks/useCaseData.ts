import React from 'react';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { CaseData, CaseState } from '../types/case.types';
import sampleCases from '@/data/sample-cases.json';

// Mock verilerden rastgele bir vaka seçmek için yardımcı fonksiyon
const getRandomMockCase = () => {
  const mockCases = sampleCases.cases;
  const randomIndex = Math.floor(Math.random() * mockCases.length);
  const mockCase = mockCases[randomIndex];
  
  // Mock veriyi CaseData formatına dönüştür
  const convertedCase: CaseData = {
    id: mockCase.id,
    title: mockCase.title,
    difficulty: mockCase.difficulty,
    medicalReport: {
      patientId: `HST-2024-${mockCase.id.split('_')[1]}`,
      patientPhoto: undefined,
      hospitalInfo: {
        name: 'Merkez Üniversite Hastanesi',
        department: getDepartmentName(mockCase.departmentId),
        date: new Date().toISOString().split('T')[0],
        doctorName: 'Dr. Ahmet Kardiyoğlu'
      },
      patient: {
        age: mockCase.patientInfo.age,
        gender: mockCase.patientInfo.gender === 'Male' ? 'Erkek' : 'Kadın',
        weight: '75 kg', // Mock veri
        height: '175 cm'  // Mock veri
      },
      medicalHistory: mockCase.patientInfo.medicalHistory,
      medications: mockCase.patientInfo.currentMedications,
      allergies: ['Bilinmiyor'], // Mock veri
      chiefComplaint: mockCase.description,
      presentIllness: mockCase.description,
      socialHistory: {
        smoking: mockCase.patientInfo.medicalHistory.some(h => h.includes('Sigara')) || mockCase.patientInfo.medicalHistory.some(h => h.includes('sigara')),
        alcohol: false,
        other: 'Bilinmiyor'
      },
      vitals: {
        bp: mockCase.vitalSigns.bloodPressure,
        hr: mockCase.vitalSigns.heartRate,
        temp: mockCase.vitalSigns.temperature,
        spo2: mockCase.vitalSigns.oxygenSaturation
      }
    },
    symptoms: mockCase.symptoms,
    aiInsights: [
      'Belirtiler akut koroner sendromu düşündürüyor',
      'Yüksek olasılıkla miyokard infarktüsü',
      'Acil EKG ve kardiyak enzimler öneriliyor'
    ]
  };
  
  return convertedCase;
};

// Departman ID'sine göre departman adı döndüren yardımcı fonksiyon
const getDepartmentName = (deptId: string) => {
  switch (deptId) {
    case 'cardiology': return 'Kardiyoloji Kliniği';
    case 'endocrinology': return 'Endokrinoloji Kliniği';
    case 'pulmonology': return 'Göğüs Hastalıkları Kliniği';
    default: return 'Dahiliye Kliniği';
  }
};

export const useCaseData = (deptId?: string) => {
  const router = useRouter();
  const [caseState, setCaseState] = React.useState<CaseState>({
    selectedSymptoms: [],
    aiAnalysis: false,
    confidenceScore: 0,
    showDiagnosis: false
  });
  
  const [caseData, setCaseData] = React.useState<CaseData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Load case data from mock data
  React.useEffect(() => {
    loadCaseData();
  }, [deptId]);

  const loadCaseData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Mock verilerden rastgele bir vaka seç
      const mockCase = getRandomMockCase();
      setCaseData(mockCase);
      
    } catch (err: any) {
      console.error('Failed to load case data:', err);
      setError(err.message || 'Vaka yüklenirken hata oluştu');
      
      Alert.alert(
        'Hata', 
        'Vaka yüklenirken hata oluştu.',
        [{ text: 'Tamam' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAiAnalysis = () => {
    setCaseState(prev => ({ ...prev, aiAnalysis: true }));
    // Simulate AI processing delay
    setTimeout(() => {
      setCaseState(prev => ({ 
        ...prev, 
        aiAnalysis: false, 
        confidenceScore: 85 
      }));
    }, 2000);
  };

  const handleSymptomSelect = (symptom: string) => {
    setCaseState(prev => ({
      ...prev,
      selectedSymptoms: prev.selectedSymptoms.includes(symptom)
        ? prev.selectedSymptoms.filter(s => s !== symptom)
        : [...prev.selectedSymptoms, symptom]
    }));
  };

  const handleStartDiagnosis = () => {
    if (!caseData) return;
    setCaseState(prev => ({ ...prev, showDiagnosis: true }));
    router.push({ pathname: '/diagnosis', params: { caseId: caseData.id } } as any);
  };

  const handlePharmacyConsult = () => {
    if (!caseData) return;
    router.push({ pathname: '/pharmacy-consult', params: { caseId: caseData.id } } as any);
  };

  return {
    caseData,
    isLoading,
    error,
    selectedSymptoms: caseState.selectedSymptoms,
    aiAnalysis: caseState.aiAnalysis,
    confidenceScore: caseState.confidenceScore,
    showDiagnosis: caseState.showDiagnosis,
    handleAiAnalysis,
    handleSymptomSelect,
    handleStartDiagnosis,
    handlePharmacyConsult,
    reloadCase: loadCaseData
  };
};