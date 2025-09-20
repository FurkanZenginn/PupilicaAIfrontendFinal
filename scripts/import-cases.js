/**
 * Case Import Script for Backend
 * Bu script'i backend projesinde kullanarak vakaları veritabanına yükleyebilirsin
 */

const fs = require('fs');
const path = require('path');

// Backend'deki Case modeli (örnek)
// const Case = require('../models/Case');

/**
 * JSON dosyasından vakaları okuyup veritabanına yükler
 */
async function importCasesToDatabase() {
  try {
    // JSON dosyasını oku
    const casesFile = path.join(__dirname, '../data/sample-cases.json');
    const rawData = fs.readFileSync(casesFile, 'utf8');
    const { cases } = JSON.parse(rawData);
    
    console.log(`🎯 ${cases.length} vaka yüklenecek...`);
    
    for (const caseData of cases) {
      try {
        // Veritabanına ekle
        // await Case.create(caseData);
        
        // Mongoose için:
        // const newCase = new Case(caseData);
        // await newCase.save();
        
        // Sequelize için:
        // await Case.create(caseData);
        
        console.log(`✅ Vaka eklendi: ${caseData.title}`);
        
      } catch (error) {
        console.error(`❌ Vaka eklenemedi (${caseData.title}):`, error.message);
      }
    }
    
    console.log('🎉 Vaka yükleme işlemi tamamlandı!');
    
  } catch (error) {
    console.error('❌ Import hatası:', error);
  }
}

/**
 * Departman bazında vaka sayısını kontrol et
 */
async function checkCasesByDepartment() {
  try {
    const departments = ['cardiology', 'endocrinology', 'pulmonology', 'neurology'];
    
    for (const dept of departments) {
      // const count = await Case.countDocuments({ departmentId: dept });
      // console.log(`📊 ${dept}: ${count} vaka`);
    }
    
  } catch (error) {
    console.error('❌ Kontrol hatası:', error);
  }
}

/**
 * Tüm vakaları sil (test için)
 */
async function clearAllCases() {
  try {
    // const result = await Case.deleteMany({});
    // console.log(`🗑️ ${result.deletedCount} vaka silindi`);
  } catch (error) {
    console.error('❌ Silme hatası:', error);
  }
}

// CLI kullanımı
const command = process.argv[2];

switch (command) {
  case 'import':
    importCasesToDatabase();
    break;
    
  case 'check':
    checkCasesByDepartment();
    break;
    
  case 'clear':
    clearAllCases();
    break;
    
  default:
    console.log(`
📋 Kullanım:
  node import-cases.js import  - Vakaları yükle
  node import-cases.js check   - Vaka sayılarını kontrol et  
  node import-cases.js clear   - Tüm vakaları sil
    `);
}

module.exports = {
  importCasesToDatabase,
  checkCasesByDepartment,
  clearAllCases
};