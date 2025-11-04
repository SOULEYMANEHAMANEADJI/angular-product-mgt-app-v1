# 🧪 Guide de Test - Application CRUD

## ✅ Checklist de Test Complet

### 1. 🏠 Dashboard
- [ ] Vérifier les 4 cartes statistiques
  - Total produits: 12
  - Valeur stock: calculée correctement
  - Produits actifs: compteur exact
  - Catégories: 5
- [ ] Tester les 3 graphiques
  - Distribution catégories (bar chart)
  - Distribution statuts (pie chart)
  - Top 5 produits (horizontal bar)
- [ ] Responsive: tester à 1920px, 768px, 480px

### 2. 📦 Gestion Produits

#### 🔍 Filtres
- [ ] **Recherche textuelle**
  - Taper "Mouse" → doit filtrer
  - Taper "Accessories" → doit filtrer
  - Vérifier le compteur de résultats
  - Chip "Recherche" apparaît

- [ ] **Filtre Catégorie**
  - Sélectionner "Electronics"
  - Sélectionner "Accessories"
  - Sélectionner "Toutes"
  - Chip "Catégorie" apparaît

- [ ] **Filtre Statut**
  - Sélectionner "Actif"
  - Sélectionner "Inactif"
  - Sélectionner "Discontinué"
  - Sélectionner "Tous"
  - Chip "Statut" apparaît

- [ ] **Multi-filtres**
  - Activer recherche + catégorie + statut
  - Vérifier que tous les chips s'affichent
  - Cliquer "Réinitialiser" → tout se clear

- [ ] **Reset filtres**
  - Cliquer sur X des chips individuels
  - Cliquer sur "Réinitialiser"
  - Vérifier que pagination revient à page 1

#### 📄 Pagination
- [ ] Vérifier pagination par défaut: **5 produits**
- [ ] Tester changement: 10, 25, 50, 100
- [ ] Naviguer entre pages avec flèches
- [ ] Tester "First page" et "Last page"
- [ ] Vérifier compteur: "1-5 sur 12"

#### 🔢 Tri
- [ ] Cliquer sur "Nom" → tri A-Z puis Z-A
- [ ] Cliquer sur "Catégorie" → tri alphabétique
- [ ] Cliquer sur "Prix" → tri croissant/décroissant
- [ ] Cliquer sur "Quantité" → tri numérique
- [ ] Cliquer sur "Statut" → tri par statut

#### ➕ Créer Produit
- [ ] Cliquer "Nouveau Produit"
- [ ] Remplir formulaire:
  - Nom: "Test Product"
  - Catégorie: "Electronics"
  - Prix: 99.99
  - Quantité: 50
  - Statut: "active"
  - Image: URL Unsplash
- [ ] Sauvegarder → vérifier ajout dans liste
- [ ] Vérifier validation champs vides

#### ✏️ Modifier Produit
- [ ] Cliquer icône "edit" sur un produit
- [ ] Modifier le nom
- [ ] Modifier le prix
- [ ] Sauvegarder → vérifier mise à jour

#### 🗑️ Supprimer Produit
- [ ] Cliquer icône "delete"
- [ ] Vérifier dialog confirmation
- [ ] Confirmer → vérifier suppression
- [ ] Annuler → vérifier non-suppression

#### 📥 Export
- [ ] **CSV**
  - Cliquer Export → CSV
  - Télécharger `produits.csv`
  - Ouvrir dans Excel/Calc
  - Vérifier colonnes: Nom, Catégorie, Prix, Quantité, Statut, Dates

- [ ] **PDF**
  - Cliquer Export → PDF
  - Télécharger `produits.pdf`
  - Ouvrir PDF
  - Vérifier:
    - Titre "Liste des Produits"
    - Date du jour
    - Total produits
    - Tableau avec en-têtes purple
    - Rayures alternées
    - Toutes les colonnes lisibles

#### 📱 Responsive
- [ ] Desktop 1920px:
  - Table complète visible
  - Tous les filtres sur 1 ligne
  - 4 colonnes d'actions

- [ ] Tablette 768px:
  - Filtres sur 2 lignes
  - Table scrollable horizontalement
  - Actions compactes

- [ ] Mobile 480px:
  - Filtres empilés verticalement
  - Scroll horizontal table
  - Boutons pleine largeur
  - Datetime réduit

### 3. 🏷️ Gestion Catégories

#### 🔍 Recherche
- [ ] Taper "Electr" → doit filtrer "Electronics"
- [ ] Taper "device" → doit filtrer par description
- [ ] Vérifier compteur de résultats
- [ ] Cliquer X → clear recherche

#### 📄 Pagination
- [ ] Vérifier pagination par défaut: **5 catégories**
- [ ] Changer: 10, 25, 50
- [ ] Naviguer entre pages
- [ ] Vérifier compteur correct

#### ➕ Créer Catégorie
- [ ] Cliquer "Nouvelle Catégorie"
- [ ] Remplir:
  - Nom: "Gaming" (unique!)
  - Description: "Gaming accessories"
  - Icône: "videogame_asset"
  - Couleur: "Purple Blue"
- [ ] Vérifier **prévisualisation en direct**
- [ ] Sauvegarder → vérifier ajout grid

#### ✅ Validation Unicité
- [ ] Créer catégorie "Electronics" (existe déjà)
- [ ] Vérifier erreur: "Le nom existe déjà"
- [ ] Modifier nom → erreur disparaît
- [ ] Tester debounce (taper vite)

#### ✏️ Modifier Catégorie
- [ ] Cliquer "Modifier" sur une carte
- [ ] Changer description
- [ ] Changer icône
- [ ] Changer couleur
- [ ] Vérifier prévisualisation
- [ ] Sauvegarder → vérifier mise à jour

#### 🗑️ Supprimer Catégorie
- [ ] Cliquer "Supprimer"
- [ ] Vérifier dialog avec warning produits
- [ ] Confirmer → vérifier suppression
- [ ] Annuler → vérifier non-suppression

#### 📥 Export
- [ ] **CSV**
  - Cliquer Export → CSV
  - Télécharger `categories.csv`
  - Vérifier colonnes: Nom, Description, Icône, Couleur, Dates

- [ ] **PDF**
  - Cliquer Export → PDF
  - Télécharger `categories.pdf`
  - Vérifier:
    - Titre "Liste des Catégories"
    - Date et total
    - Tableau formaté
    - Colonnes adaptées

#### 📱 Responsive Grid
- [ ] Desktop 1200px+: 3 colonnes
- [ ] Tablette 768-1200px: 2 colonnes
- [ ] Mobile <768px: 1 colonne
- [ ] Cartes avec hover effect
- [ ] Gradient headers visibles

### 4. 📊 Import/Export

#### 📥 Export Produits
- [ ] Onglet "Produits"
- [ ] Cliquer "Exporter CSV" → télécharge
- [ ] Cliquer "Exporter JSON" → télécharge
- [ ] Ouvrir fichiers → vérifier format

#### 📥 Export Catégories
- [ ] Onglet "Catégories"
- [ ] Cliquer "Exporter CSV" → télécharge
- [ ] Cliquer "Exporter JSON" → télécharge
- [ ] Ouvrir fichiers → vérifier format

#### 📤 Import Produits
- [ ] Préparer CSV/JSON valide
- [ ] Glisser-déposer dans zone
- [ ] Vérifier prévisualisation
- [ ] Cliquer "Importer"
- [ ] Vérifier message succès
- [ ] Aller dans "Produits" → vérifier ajout

#### 📤 Import Catégories
- [ ] Préparer CSV/JSON valide
- [ ] Glisser-déposer
- [ ] Vérifier prévisualisation
- [ ] Importer → vérifier succès
- [ ] Aller dans "Catégories" → vérifier

#### ❌ Import Invalide
- [ ] Importer fichier .txt → erreur format
- [ ] Importer CSV malformé → erreur parsing
- [ ] Vérifier messages d'erreur clairs

### 5. 🕐 Horloge en Direct

#### ⏰ Fonctionnement
- [ ] Vérifier horloge dans toolbar
- [ ] Observer mise à jour **chaque seconde**
- [ ] Format: "mardi 29 octobre 2025 à HH:MM:SS"
- [ ] Icône "schedule" présente

#### 🎨 Design
- [ ] Background semi-transparent
- [ ] Effet glassmorphism (blur)
- [ ] Texte blanc lisible
- [ ] Padding confortable

#### 📱 Responsive
- [ ] Desktop: taille normale (0.875rem)
- [ ] Tablette 768px: réduit (0.75rem)
- [ ] Mobile 480px: compact (0.7rem)
- [ ] Overflow: ellipsis "..." si trop long

### 6. 🎨 Navigation & UI

#### 📍 Sidebar
- [ ] Cliquer "Dashboard" → route /
- [ ] Cliquer "Produits" → route /products
- [ ] Cliquer "Catégories" → route /categories
- [ ] Cliquer "Import/Export" → route /import-export
- [ ] Vérifier highlight actif (purple)
- [ ] Icônes Material correctes

#### 🎨 Toolbar
- [ ] Titre "Product CRUD App" visible
- [ ] Icône inventory_2 présente
- [ ] Horloge en direct fonctionne
- [ ] Gradient background purple/blue
- [ ] Ombre visible

#### 📱 Responsive Navigation
- [ ] Desktop: sidebar toujours visible (mode="side")
- [ ] Mobile <768px: sidebar overlay (mode="over")
- [ ] Burger menu apparaît mobile
- [ ] Cliquer dehors → ferme sidebar

### 7. 🎯 Performance & UX

#### ⚡ Chargement
- [ ] Spinners apparaissent pendant loading
- [ ] Transitions fluides
- [ ] Pas de freeze UI
- [ ] Messages "Chargement..." clairs

#### ✨ Animations
- [ ] Hover effects sur cartes
- [ ] Hover rows table
- [ ] Transitions boutons
- [ ] Chips removal animation

#### 🎨 Design Consistency
- [ ] Même palette couleurs partout
- [ ] Icons Material uniformes
- [ ] Spacing cohérent (24px, 16px, 8px)
- [ ] Typography harmonieuse

### 8. 🔧 Tests Techniques

#### 🌐 Browser Compatibility
- [ ] Chrome: tout fonctionne
- [ ] Firefox: tout fonctionne
- [ ] Safari: backdrop-filter avec -webkit
- [ ] Edge: tout fonctionne

#### 📱 Device Testing
- [ ] iPhone SE (375px)
- [ ] iPhone 12 Pro (390px)
- [ ] iPad (768px)
- [ ] Desktop 1920px

#### 🚀 Build Production
```bash
ng build --configuration production
```
- [ ] Build réussit sans erreurs
- [ ] Pas de warnings critiques
- [ ] Bundle size raisonnable
- [ ] Source maps générées

---

## 📊 Résultats Attendus

### ✅ Tous les tests passent:
- 🏆 **100% fonctionnel**
- 🎨 **Design professionnel**
- 📱 **Fully responsive**
- ⚡ **Performant**
- ♿ **Accessible**

### 📈 Métriques
- **Time to Interactive**: < 3s
- **Performance Score**: > 90
- **Accessibility Score**: > 90
- **Best Practices**: 100
- **SEO**: > 80

---

## 🐛 Debugging

### Problèmes Potentiels

#### ❌ JSON Server ne démarre pas
```bash
# Vérifier port 3000
netstat -ano | findstr :3000

# Tuer processus
taskkill /PID <PID> /F

# Redémarrer
npm run server
```

#### ❌ Angular ne compile pas
```bash
# Nettoyer node_modules
rm -rf node_modules package-lock.json
npm install

# Nettoyer cache Angular
ng cache clean

# Rebuild
ng serve
```

#### ❌ PDF ne se génère pas
- Vérifier console navigateur
- Vérifier imports jspdf et jspdf-autotable
- Vérifier version libraries

#### ❌ Images ne chargent pas
- Vérifier URLs Unsplash
- Vérifier connexion internet
- Fallback images via placeholder

---

## ✅ Validation Finale

### Checklist Déploiement
- [ ] Tous les tests manuels passent
- [ ] Aucune erreur console
- [ ] Build production réussit
- [ ] README.md complet
- [ ] db.json avec données test
- [ ] package.json à jour
- [ ] .gitignore configuré

### 🎉 Prêt pour Production!

**L'application est complète, testée et prête à être déployée!**

---

**Date du Test** : _______________  
**Testeur** : _______________  
**Résultat** : ✅ PASS / ❌ FAIL  
**Notes** : _______________
