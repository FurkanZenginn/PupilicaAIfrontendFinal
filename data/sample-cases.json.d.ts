declare const sampleCases: {
  cases: Array<{
    id: string;
    title: string;
    description: string;
    departmentId: string;
    difficulty: string;
    estimatedTime: number;
    symptoms: string[];
    patientInfo: {
      age: number;
      gender: string;
      medicalHistory: string[];
      currentMedications: string[];
    };
    diagnosticTests: Array<{
      name: string;
      result: string;
      normalRange: string;
    }>;
    vitalSigns: {
      bloodPressure: string;
      heartRate: string;
      temperature: string;
      oxygenSaturation: string;
    };
    correctDiagnosis: string;
    differentialDiagnosis: string[];
    treatment: string[];
    learningPoints: string[];
  }>;
};

export default sampleCases;