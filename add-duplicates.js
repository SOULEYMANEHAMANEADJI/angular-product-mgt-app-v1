// Script pour ajouter des doublons à la base de données pour tester la fonctionnalité
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

// Ajouter quelques produits en double
const duplicateProducts = [
  {
    id: crypto.randomUUID(),
    name: "Laptop Pro", // Doublon
    category: "Electronics",
    price: 1399.99,
    quantity: 10,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: crypto.randomUUID(),
    name: "wireless mouse", // Doublon (case insensitive)
    category: "Accessories",
    price: 25.99,
    quantity: 45,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: crypto.randomUUID(),
    name: "4K Monitor", // Doublon
    category: "Electronics",
    price: 450.00,
    quantity: 5,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=400&fit=crop",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Ajouter quelques catégories en double
const duplicateCategories = [
  {
    id: crypto.randomUUID(),
    name: "electronics", // Doublon (case insensitive)
    description: "Tous types d'électronique moderne",
    icon: "devices",
    color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: crypto.randomUUID(),
    name: "Accessories", // Doublon exact
    description: "Accessoires informatiques variés",
    icon: "shopping_bag",
    color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Ajouter les doublons
db.products.push(...duplicateProducts);
db.categories.push(...duplicateCategories);

// Sauvegarder
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

console.log('✅ Doublons ajoutés avec succès!');
console.log(`   - ${duplicateProducts.length} produits en double`);
console.log(`   - ${duplicateCategories.length} catégories en double`);
console.log('\nRedémarrez votre application Angular pour voir les changements.');
