// Script de test pour vérifier la détection de doublons
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

console.log('=== TEST DE DÉTECTION DE DOUBLONS ===\n');

// Test pour les catégories
console.log('📦 CATÉGORIES:');
console.log(`Total: ${db.categories.length}`);

const categoryNames = {};
db.categories.forEach(cat => {
  const nameLower = cat.name.toLowerCase().trim();
  if (!categoryNames[nameLower]) {
    categoryNames[nameLower] = [];
  }
  categoryNames[nameLower].push(cat);
});

console.log('\nGroupes de doublons détectés:');
let totalCategoryDuplicates = 0;
let categoryDuplicateGroups = 0;

Object.keys(categoryNames).forEach(key => {
  if (categoryNames[key].length > 1) {
    categoryDuplicateGroups++;
    const duplicateCount = categoryNames[key].length - 1;
    totalCategoryDuplicates += duplicateCount;

    console.log(`\n"${categoryNames[key][0].name}":`);
    console.log(`  - ${categoryNames[key].length} éléments au total`);
    console.log(`  - ${duplicateCount} doublon(s)`);

    categoryNames[key].forEach((cat, index) => {
      console.log(`    ${index === 0 ? '⭐ ORIGINAL' : '📋 DOUBLON ' + index}: ${cat.name} (ID: ${cat.id.substring(0, 8)}...)`);
    });
  }
});

console.log(`\n✅ Résumé Catégories:`);
console.log(`   Groupes de doublons: ${categoryDuplicateGroups}`);
console.log(`   Total doublons: ${totalCategoryDuplicates}`);

// Test pour les produits
console.log('\n\n📦 PRODUITS:');
console.log(`Total: ${db.products.length}`);

const productNames = {};
db.products.forEach(prod => {
  const nameLower = prod.name.toLowerCase().trim();
  if (!productNames[nameLower]) {
    productNames[nameLower] = [];
  }
  productNames[nameLower].push(prod);
});

console.log('\nGroupes de doublons détectés:');
let totalProductDuplicates = 0;
let productDuplicateGroups = 0;

Object.keys(productNames).forEach(key => {
  if (productNames[key].length > 1) {
    productDuplicateGroups++;
    const duplicateCount = productNames[key].length - 1;
    totalProductDuplicates += duplicateCount;

    console.log(`\n"${productNames[key][0].name}":`);
    console.log(`  - ${productNames[key].length} éléments au total`);
    console.log(`  - ${duplicateCount} doublon(s)`);

    productNames[key].forEach((prod, index) => {
      console.log(`    ${index === 0 ? '⭐ ORIGINAL' : '📋 DOUBLON ' + index}: ${prod.name} (Prix: ${prod.price}€, ID: ${prod.id.substring(0, 8)}...)`);
    });
  }
});

console.log(`\n✅ Résumé Produits:`);
console.log(`   Groupes de doublons: ${productDuplicateGroups}`);
console.log(`   Total doublons: ${totalProductDuplicates}`);

console.log('\n\n=== FIN DU TEST ===');
