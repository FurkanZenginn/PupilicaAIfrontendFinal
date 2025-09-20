/**
 * Case Mapper Utility
 * Converts backend Case format to our MedicalReport format
 */

import { Case } from '@/services/api/types/api-types';
import { MedicalReport, CaseData } from '@/screens/case/types/case.types';

/**
 * Maps backend Case data to our MedicalReport format
 */
export const mapCaseToMedicalReport = (backendCase: Case): MedicalReport => {
  // Generate patient ID if not available
  const patientId = `HST-${new Date().getFullYear()}-${backendCase.id.slice(-3).toUpperCase()}`;
  
  // Get department name based on departmentId
  const getDepartmentName = (deptId: string): string => {
    const departmentMap: { [key: string]: string } = {
      'cardiology': 'Kardiyoloji Kliniği',
      'neurology': 'Nöroloji Kliniği', 
      'endocrinology': 'Endokrinoloji Kliniği',
      'pulmonology': 'Göğüs Hastalıkları Kliniği',
      'emergency': 'Acil Tıp Kliniği',
      'internal': 'İç Hastalıkları Kliniği',
      'surgery': 'Genel Cerrahi Kliniği'
    };
    return departmentMap[deptId] || `${deptId} Kliniği`;
  };

  // Generate doctor name based on department
  const getDoctorName = (deptId: string): string => {
    const doctorMap: { [key: string]: string } = {
      'cardiology': 'Ahmet Kardiyoğlu',
      'neurology': 'Ayşe Nöroloji',
      'endocrinology': 'Mehmet Endokrin',
      'pulmonology': 'Fatma Göğüs',
      'emergency': 'Ali Acil',
      'internal': 'Zeynep İç',
      'surgery': 'Hasan Cerrahi'
    };
    return doctorMap[deptId] || 'Uzman Doktor';
  };

  const medicalReport: MedicalReport = {
    patientId: patientId,
    patientPhoto: undefined, // Backend'den gelirse buraya eklenecek
    hospitalInfo: {
      name: 'Merkez Üniversite Hastanesi',
      department: getDepartmentName(backendCase.departmentId),
      date: backendCase.createdAt,
      doctorName: getDoctorName(backendCase.departmentId)
    },
    patient: {
      age: backendCase.patientInfo.age,
      gender: backendCase.patientInfo.gender === 'Male' ? 'Erkek' : 'Kadın',
      weight: '75 kg', // Backend'de yoksa default
      height: '170 cm'  // Backend'de yoksa default
    },
    medicalHistory: backendCase.patientInfo.medicalHistory || [],
    medications: backendCase.patientInfo.currentMedications || [],
    allergies: [], // Backend'den gelirse buraya eklenecek
    chiefComplaint: backendCase.description || 'Ana şikayet bilgisi mevcut değil',
    presentIllness: backendCase.description || 'Mevcut hastalık öyküsü detaylandırılacak',
    socialHistory: {
      smoking: false, // Backend'den gelirse güncellenecek
      alcohol: false,
      other: undefined
    },
    vitals: {
      bp: '120/80 mmHg', // Backend'den gelirse güncellenecek
      hr: '72 bpm',
      temp: '36.5°C', 
      spo2: '98%'
    }
  };

  return medicalReport;
};

/**
 * Maps backend Case to our CaseData format
 */
export const mapBackendCaseToCaseData = (backendCase: Case): CaseData => {
  return {
    id: backendCase.id,
    title: backendCase.title,
    difficulty: backendCase.difficulty,
    medicalReport: mapCaseToMedicalReport(backendCase),
    symptoms: backendCase.symptoms,
    aiInsights: [] // AI insights will be loaded separately
  };
};

/**
 * Enhanced mapping with diagnostic tests
 */
export const enhanceMedicalReportWithTests = (
  medicalReport: MedicalReport, 
  diagnosticTests?: Case['diagnosticTests']
): MedicalReport => {
  if (!diagnosticTests) return medicalReport;

  // Update vitals based on diagnostic tests
  diagnosticTests.forEach(test => {
    switch (test.name.toLowerCase()) {
      case 'blood pressure':
      case 'kan basıncı':
        medicalReport.vitals.bp = test.result;
        break;
      case 'heart rate':
      case 'nabız':
        medicalReport.vitals.hr = test.result;
        break;
      case 'temperature':
      case 'ateş':
        medicalReport.vitals.temp = test.result;
        break;
      case 'oxygen saturation':
      case 'spo2':
        medicalReport.vitals.spo2 = test.result;
        break;
    }
  });

  return medicalReport;
};

/**
 * Convert difficulty from English to Turkish
 */
export const mapDifficultyToTurkish = (difficulty: string): string => {
  const difficultyMap: { [key: string]: string } = {
    'Beginner': 'Kolay',
    'Intermediate': 'Orta', 
    'Advanced': 'Zor'
  };
  return difficultyMap[difficulty] || difficulty;
};