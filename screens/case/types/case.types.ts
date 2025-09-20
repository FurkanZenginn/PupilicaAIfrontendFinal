export interface Patient {
  age: number;
  gender: string;
  weight: string;
  height: string;
}

export interface HospitalInfo {
  name: string;
  department: string;
  date: string;
  doctorName: string;
}

export interface SocialHistory {
  smoking: boolean;
  alcohol: boolean;
  other?: string;
}

export interface MedicalReport {
  patientId: string;
  patientPhoto?: string;
  hospitalInfo: HospitalInfo;
  patient: Patient;
  medicalHistory: string[];
  medications: string[];
  allergies: string[];
  chiefComplaint: string;
  presentIllness: string;
  socialHistory: SocialHistory;
  vitals: Vitals;
}

export interface Vitals {
  bp: string;
  hr: string;
  temp: string;
  spo2: string;
}

export interface CaseData {
  id: string;
  title: string;
  difficulty: string;
  medicalReport: MedicalReport;
  symptoms: string[];
  aiInsights: string[];
}

export interface CaseScreenProps {
  deptId?: string;
}

export interface CaseState {
  selectedSymptoms: string[];
  aiAnalysis: boolean;
  confidenceScore: number;
  showDiagnosis: boolean;
}