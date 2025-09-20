/**
 * Basit Vaka Üretici - AI Olmadan
 * Bu script AI gerektirmez, kendi template'leri kullanır
 */

const fs = require('fs').promises;

/**
 * Vaka şablonları ve varyasyonları
 */
const CASE_TEMPLATES = {
  cardiology: {
    templates: [
      {
        title: "Akut Miyokard İnfarktüsü",
        symptoms: ["Şiddetli göğüs ağrısı", "Sol kola yayılan ağrı", "Nefes darlığı", "Terleme", "Bulantı"],
        ages: [45, 52, 58, 62, 48],
        diagnoses: ["STEMI", "NSTEMI", "Akut Koroner Sendrom"]
      },
      {
        title: "Konjestif Kalp Yetmezliği", 
        symptoms: ["Nefes darlığı", "Ayak şişmesi", "Gece nefes darlığı", "Halsizlik", "Çarpıntı"],
        ages: [65, 70, 58, 72, 68],
        diagnoses: ["Sistolik Kalp Yetmezliği", "Diyastolik Kalp Yetmezliği"]
      },
      {
        title: "Hipertansif Kriz",
        symptoms: ["Şiddetli baş ağrısı", "Bulanık görme", "Göğüs ağrısı", "Nefes darlığı", "Bulantı"],
        ages: [55, 60, 48, 67, 72],
        diagnoses: ["Hipertansif Acil", "Hipertansif Urjans"]
      }
    ]
  },
  
  endocrinology: {
    templates: [
      {
        title: "Diyabetik Ketoasidoz",
        symptoms: ["Bulantı ve kusma", "Karın ağrısı", "Hızlı nefes alma", "Ağızda meyve kokusu", "Bilinç bulanıklığı"],
        ages: [22, 28, 35, 19, 42],
        diagnoses: ["DKA", "Tip 1 Diyabet Komplikasyonu"]
      },
      {
        title: "Hipotiroidizm",
        symptoms: ["Halsizlik", "Kilo alımı", "Soğuk intoleransı", "Kabızlık", "Saç dökülmesi"],
        ages: [35, 42, 28, 55, 48],
        diagnoses: ["Primer Hipotiroidizm", "Hashimoto Tiroiditi"]
      },
      {
        title: "Hipoglisemi",
        symptoms: ["Titreme", "Terleme", "Çarpıntı", "Açlık hissi", "Bilinç bulanıklığı"],
        ages: [30, 45, 38, 52, 28],
        diagnoses: ["İnsülin Hipoglisemisi", "Reaktif Hipoglisemi"]
      }
    ]
  },
  
  pulmonology: {
    templates: [
      {
        title: "Astım Akut Atak",
        symptoms: ["Nefes darlığı", "Hırıltılı solunum", "Öksürük", "Göğüste sıkışma", "Huzursuzluk"],
        ages: [25, 32, 28, 35, 42],
        diagnoses: ["Astım Atağı", "Alerjik Astım"]
      },
      {
        title: "KOAH Alevlenmesi",
        symptoms: ["Artan nefes darlığı", "Balgamlı öksürük", "Hırıltı", "Göğüs sıkışması", "Halsizlik"],
        ages: [60, 65, 58, 72, 68],
        diagnoses: ["KOAH Eksaserbasyonu", "Kronik Bronşit"]
      },
      {
        title: "Pnömoni",
        symptoms: ["Ateş", "Öksürük", "Balgam", "Nefes darlığı", "Göğüs ağrısı"],
        ages: [35, 28, 42, 55, 48],
        diagnoses: ["Bakteriyel Pnömoni", "Atipik Pnömoni"]
      }
    ]
  },
  
  neurology: {
    templates: [
      {
        title: "İskemik İnme",
        symptoms: ["Ani konuşma bozukluğu", "Yüz asimetrisi", "Kol güçsüzlüğü", "Yürüme güçlüğü", "Bilinç bulanıklığı"],
        ages: [65, 70, 58, 72, 68],
        diagnoses: ["Akut İskemik İnme", "Laküner İnfarkt"]
      },
      {
        title: "Epileptik Nöbet",
        symptoms: ["Bilinç kaybı", "Kasılmalar", "Dil ısırması", "İdrar kaçırma", "Konfüzyon"],
        ages: [25, 32, 28, 35, 42],
        diagnoses: ["Jeneralize Tonik-Klonik Nöbet", "Fokal Nöbet"]
      },
      {
        title: "Migren Atağı",
        symptoms: ["Şiddetli baş ağrısı", "Bulantı", "Işık hassasiyeti", "Ses hassasiyeti", "Görme bozukluğu"],
        ages: [30, 25, 35, 28, 42],
        diagnoses: ["Migren", "Aura'lı Migren"]
      }
    ]
  }
};

/**
 * Rastgele vaka üret
 */
function generateRandomCase(department, difficulty = 'Intermediate') {
  const departmentTemplates = CASE_TEMPLATES[department];
  if (!departmentTemplates) {
    throw new Error(`Desteklenmeyen departman: ${department}`);
  }
  
  // Rastgele template seç
  const template = departmentTemplates.templates[Math.floor(Math.random() * departmentTemplates.templates.length)];
  
  // Rastgele değerler
  const age = template.ages[Math.floor(Math.random() * template.ages.length)];
  const gender = Math.random() > 0.5 ? 'Male' : 'Female';
  const genderTr = gender === 'Male' ? 'Erkek' : 'Kadın';
  const diagnosis = template.diagnoses[Math.floor(Math.random() * template.diagnoses.length)];
  
  // Zorluk seviyesine göre süre
  const timeMap = { 'Beginner': 15, 'Intermediate': 20, 'Advanced': 30 };
  const estimatedTime = timeMap[difficulty] + Math.floor(Math.random() * 10);
  
  // Rastgele vital bulgular
  const vitals = generateRandomVitals(department);
  
  // Vaka oluştur
  const caseData = {
    id: `case_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    title: template.title,
    description: `${age} yaşında ${genderTr} hasta, ${template.symptoms[0]} şikayeti ile başvurdu.`,
    departmentId: department,
    difficulty: difficulty,
    estimatedTime: estimatedTime,
    symptoms: template.symptoms,
    patientInfo: {
      age: age,
      gender: gender,
      medicalHistory: generateMedicalHistory(department, age),
      currentMedications: generateMedications(department)
    },
    diagnosticTests: generateDiagnosticTests(department),
    vitalSigns: vitals,
    correctDiagnosis: diagnosis,
    differentialDiagnosis: generateDifferentialDiagnosis(department),
    treatment: generateTreatment(department, diagnosis),
    learningPoints: generateLearningPoints(department),
    createdAt: new Date().toISOString(),
    isCompleted: false
  };
  
  return caseData;
}

/**
 * Rastgele vital bulgular
 */
function generateRandomVitals(department) {
  const baseVitals = {
    cardiology: {
      bloodPressure: [`${120 + Math.floor(Math.random() * 60)}/${80 + Math.floor(Math.random() * 30)} mmHg`],
      heartRate: [`${70 + Math.floor(Math.random() * 50)} bpm`],
      temperature: [`${36.0 + Math.random() * 2.0}°C`],
      oxygenSaturation: [`${92 + Math.floor(Math.random() * 8)}%`]
    },
    endocrinology: {
      bloodPressure: [`${110 + Math.floor(Math.random() * 40)}/${70 + Math.floor(Math.random() * 25)} mmHg`],
      heartRate: [`${65 + Math.floor(Math.random() * 40)} bpm`],
      temperature: [`${36.0 + Math.random() * 1.5}°C`],
      oxygenSaturation: [`${95 + Math.floor(Math.random() * 5)}%`]
    },
    pulmonology: {
      bloodPressure: [`${115 + Math.floor(Math.random() * 35)}/${75 + Math.floor(Math.random() * 20)} mmHg`],
      heartRate: [`${80 + Math.floor(Math.random() * 45)} bpm`],
      temperature: [`${36.5 + Math.random() * 2.5}°C`],
      oxygenSaturation: [`${88 + Math.floor(Math.random() * 12)}%`]
    },
    neurology: {
      bloodPressure: [`${125 + Math.floor(Math.random() * 55)}/${85 + Math.floor(Math.random() * 25)} mmHg`],
      heartRate: [`${75 + Math.floor(Math.random() * 35)} bpm`],
      temperature: [`${36.2 + Math.random() * 1.8}°C`],
      oxygenSaturation: [`${96 + Math.floor(Math.random() * 4)}%`]
    }
  };
  
  const deptVitals = baseVitals[department] || baseVitals.cardiology;
  
  return {
    bloodPressure: deptVitals.bloodPressure[0],
    heartRate: deptVitals.heartRate[0],
    temperature: deptVitals.temperature[0],
    oxygenSaturation: deptVitals.oxygenSaturation[0]
  };
}

/**
 * Tıbbi geçmiş üret
 */
function generateMedicalHistory(department, age) {
  const histories = {
    cardiology: ['Hipertansiyon', 'Dislipidemi', 'Diyabet', 'Sigara kullanımı', 'Aile öyküsü'],
    endocrinology: ['Tip 2 Diyabet', 'Tiroid hastalığı', 'Obezite', 'Hipertansiyon'],
    pulmonology: ['Astım', 'Sigara kullanımı', 'Alerjik rinit', 'KOAH'],
    neurology: ['Hipertansiyon', 'Migren', 'Epilepsi', 'İnme aile öyküsü']
  };
  
  const deptHistory = histories[department] || histories.cardiology;
  const count = Math.floor(Math.random() * 3) + 1;
  
  return deptHistory.slice(0, count).map(item => {
    if (age > 50 && Math.random() > 0.5) {
      return `${item} (${Math.floor(Math.random() * 10) + 2} yıl)`;
    }
    return item;
  });
}

/**
 * Mevcut ilaçlar üret
 */
function generateMedications(department) {
  const medications = {
    cardiology: ['Aspirin 100mg', 'Ramipril 5mg', 'Atorvastatin 20mg', 'Metoprolol 50mg'],
    endocrinology: ['Metformin 500mg', 'Levothyroxine 50mcg', 'İnsülin glargine', 'Glimepirid 2mg'],
    pulmonology: ['Salbutamol inhaler', 'Beklometazon inhaler', 'Montelukast 10mg', 'Prednizolon'],
    neurology: ['Levetiracetam 500mg', 'Topiramat 25mg', 'Sumatriptan 50mg', 'Aspirin 100mg']
  };
  
  const deptMeds = medications[department] || medications.cardiology;
  const count = Math.floor(Math.random() * 3) + 1;
  
  return deptMeds.slice(0, count);
}

/**
 * Tanı testleri üret
 */
function generateDiagnosticTests(department) {
  const tests = {
    cardiology: [
      { name: 'EKG', result: 'ST değişiklikleri', normalRange: 'Normal sinüs ritmi' },
      { name: 'Troponin I', result: '0.8 ng/mL', normalRange: '< 0.04 ng/mL' },
      { name: 'Ekokardiyografi', result: 'EF %45', normalRange: 'EF > %55' }
    ],
    endocrinology: [
      { name: 'Açlık Glukozu', result: '285 mg/dL', normalRange: '70-100 mg/dL' },
      { name: 'HbA1c', result: '%9.2', normalRange: '< %7' },
      { name: 'TSH', result: '8.5 mIU/L', normalRange: '0.4-4.0 mIU/L' }
    ],
    pulmonology: [
      { name: 'Peak Flow', result: '250 L/dk', normalRange: '400-500 L/dk' },
      { name: 'SpO2', result: '%89', normalRange: '> %95' },
      { name: 'Akciğer Grafisi', result: 'Hiperinflasyon', normalRange: 'Normal' }
    ],
    neurology: [
      { name: 'Beyin BT', result: 'İskemik alan', normalRange: 'Normal' },
      { name: 'EEG', result: 'Epileptik aktivite', normalRange: 'Normal' },
      { name: 'MR', result: 'Akut infarkt', normalRange: 'Normal' }
    ]
  };
  
  return tests[department] || tests.cardiology;
}

/**
 * Ayırıcı tanılar
 */
function generateDifferentialDiagnosis(department) {
  const differentials = {
    cardiology: ['Unstabil angina', 'Pulmoner emboli', 'Aort diseksiyonu', 'Perikardiyit'],
    endocrinology: ['Tip 1 diyabet', 'Tip 2 diyabet', 'Gestasyonel diyabet', 'MODY'],
    pulmonology: ['Astım', 'KOAH', 'Pnömoni', 'Pulmoner emboli'],
    neurology: ['İskemik inme', 'Hemorajik inme', 'Epilepsi', 'Migren']
  };
  
  return differentials[department] || differentials.cardiology;
}

/**
 * Tedavi önerileri
 */
function generateTreatment(department, diagnosis) {
  const treatments = {
    cardiology: ['Aspirin', 'Clopidogrel', 'Atorvastatin', 'ACE inhibitörü', 'Beta bloker'],
    endocrinology: ['İnsülin tedavisi', 'Metformin', 'Diyet düzenlemesi', 'Egzersiz'],
    pulmonology: ['Bronkodilatör', 'Kortikosteroid', 'Oksijen tedavisi', 'Antibiyotik'],
    neurology: ['Antikoagülan', 'Antiepileptik', 'Nöroprotektif tedavi', 'Rehabilitasyon']
  };
  
  return treatments[department] || treatments.cardiology;
}

/**
 * Öğrenme noktaları
 */
function generateLearningPoints(department) {
  const points = {
    cardiology: ['EKG yorumlama', 'Kardiyak enzim değerlendirmesi', 'Risk faktör analizi', 'Acil müdahale'],
    endocrinology: ['Glisemik kontrol', 'Hormon düzeylerinin yorumlanması', 'Metabolik komplikasyonlar'],
    pulmonology: ['Solunum fonksiyon testleri', 'İnhalasyon tekniği', 'Oksijen tedavisi'],
    neurology: ['Nörolojik muayene', 'Görüntüleme yorumu', 'Acil nöroloji']
  };
  
  return points[department] || points.cardiology;
}

/**
 * Toplu vaka üretme
 */
async function generateMultipleCases(departments, casesPerDepartment = 5) {
  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
  const allCases = [];

  console.log(`🎯 ${departments.length} departman için vaka üretimi başlıyor...`);

  for (const department of departments) {
    console.log(`\n📋 ${department} vakaları üretiliyor...`);
    
    for (let i = 0; i < casesPerDepartment; i++) {
      try {
        const difficulty = difficulties[i % difficulties.length];
        console.log(`  └─ ${difficulty} seviyesi vaka ${i + 1}/${casesPerDepartment}`);
        
        const caseData = generateRandomCase(department, difficulty);
        allCases.push(caseData);
        
        console.log(`  ✅ "${caseData.title}" oluşturuldu`);
        
      } catch (error) {
        console.error(`  ❌ Vaka ${i + 1} oluşturulamadı:`, error.message);
      }
    }
  }

  return allCases;
}

/**
 * Dosyaya kaydet
 */
async function saveCasesToFile(cases, filename = 'generated-cases.json') {
  try {
    const data = {
      generatedAt: new Date().toISOString(),
      totalCases: cases.length,
      method: 'template-based',
      cases: cases
    };
    
    await fs.writeFile(filename, JSON.stringify(data, null, 2), 'utf8');
    console.log(`\n💾 ${cases.length} vaka ${filename} dosyasına kaydedildi`);
    
  } catch (error) {
    console.error('Dosya kaydetme hatası:', error);
  }
}

/**
 * CLI kullanımı
 */
async function main() {
  const command = process.argv[2];
  const departments = ['cardiology', 'endocrinology', 'pulmonology', 'neurology'];
  
  switch (command) {
    case 'generate':
      const casesPerDept = parseInt(process.argv[3]) || 3;
      const cases = await generateMultipleCases(departments, casesPerDept);
      await saveCasesToFile(cases);
      break;
      
    case 'single':
      const dept = process.argv[3] || 'cardiology';
      const diff = process.argv[4] || 'Intermediate';
      const singleCase = generateRandomCase(dept, diff);
      console.log(JSON.stringify(singleCase, null, 2));
      break;
      
    default:
      console.log(`
🎯 Basit Vaka Üretici (AI Gerektirmez)

Kullanım:
  node simple-case-generator.js generate [adet]  - Tüm departmanlar için vaka üret
  node simple-case-generator.js single [dept] [difficulty] - Tek vaka üret
  
Örnekler:
  node simple-case-generator.js generate 5      - Her departmandan 5 vaka
  node simple-case-generator.js single cardiology Advanced
      `);
  }
}

// CLI'dan çalıştırılırsa
if (require.main === module) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = {
  generateRandomCase,
  generateMultipleCases,
  saveCasesToFile
};