# 🧪 Test Rapide - Gestion des Doublons

## ✅ Vérification de l'application

### 1. L'application compile-t-elle?

Regardez votre terminal où `ng serve` ou `npm start` tourne. Vous devez voir:
```
✔ Compiled successfully.
```

Si vous voyez encore des erreurs, arrêtez et relancez:
```bash
# Arrêter avec Ctrl+C
ng serve
# ou
npm start
```

### 2. Ouvrez votre navigateur

Allez sur: `http://localhost:4200`

---

## 📋 Test pour les PRODUITS

### Étape 1: Aller sur la page Produits
- Cliquez sur **"Produits"** dans le menu de gauche
- Vous devriez voir votre liste de produits

### Étape 2: Trouver le bouton "Actions"
En haut à droite, vous devriez voir:
```
[Supprimer (X)] [+ Nouveau Produit] [Actions ▼]
```

### Étape 3: Cliquer sur "Actions"
Un menu déroulant s'ouvre avec:
```
🔍 Gérer les doublons (5)  ← Nombre en rouge si doublons
─────────────────────
📄 Exporter CSV
📑 Exporter PDF
```

### Étape 4: Cliquer sur "Gérer les doublons"
Une fenêtre modale s'ouvre avec:
- **Statistiques**: Groupes de doublons, Total doublons, Sélectionnés
- **Actions Rapides**: Boutons pour tout sélectionner/désélectionner
- **Liste des groupes**: Panels expandables pour chaque groupe

### Étape 5: Développer un groupe
- Cliquez sur un panel (ex: "Laptop Pro")
- Vous voyez:
  - ⭐ **ORIGINAL** (carte verte)
  - 📋 **DOUBLON 1, 2, 3...** (cartes orange)

### Étape 6: Choisir une action
Pour chaque groupe, sélectionnez:
- ⭐ Garder l'original et supprimer les doublons
- ✅ Garder tous les éléments
- 🔄 Fusionner en un seul élément

### Étape 7: Supprimer
- Cliquez sur **"Supprimer X doublon(s)"**
- Confirmez
- ✅ Les doublons sont supprimés!

---

## 📦 Test pour les CATÉGORIES

### Même procédure:

1. Allez sur **"Catégories"** dans le menu de gauche
2. Cliquez sur **"Actions"** en haut à droite
3. Cliquez sur **"Gérer les doublons (2)"**
4. Testez la fonctionnalité

---

## 📁 Test avec fichiers CSV (Optionnel)

### Import de produits avec doublons:

1. Allez sur **"Import/Export"**
2. Dans l'onglet **Produits**
3. Cliquez sur **"Sélectionner un fichier"**
4. Sélectionnez le fichier `products-test.csv`
5. Une fenêtre de prévisualisation s'ouvre
6. Vous voyez les doublons détectés
7. Sélectionnez/désélectionnez les éléments
8. Cliquez sur **"Importer"**

### Import de catégories avec doublons:

1. Dans l'onglet **Catégories**
2. Sélectionnez le fichier `categories-test.csv`
3. Gérez les doublons dans la prévisualisation
4. Importez

---

## ❌ Si vous ne voyez PAS le bouton "Actions"

### Vérification 1: Le serveur tourne-t-il?
```bash
# Vérifiez que vous voyez:
✔ Compiled successfully.
```

### Vérification 2: Rafraîchir la page
Dans votre navigateur:
- Appuyez sur `F5` ou `Ctrl+R`
- Ou faites un hard refresh: `Ctrl+Shift+R`

### Vérification 3: Vider le cache
Dans Chrome/Edge:
- Appuyez sur `F12` pour ouvrir DevTools
- Clic droit sur le bouton refresh
- Sélectionnez **"Vider le cache et actualiser"**

### Vérification 4: Vérifier la console
Dans votre navigateur:
- Appuyez sur `F12`
- Onglet **Console**
- Regardez s'il y a des erreurs rouges
- Copiez-les et envoyez-moi

---

## 🎯 Ce que vous DEVEZ voir

### Sur la page Produits:
```
┌─────────────────────────────────────────────────┐
│  📦 Gestion des Produits                        │
│  56 produit(s) trouvé(s)                        │
│                                                 │
│  [🗑️ Supprimer (2)] [➕ Nouveau] [⋮ Actions ▼] │
└─────────────────────────────────────────────────┘
```

### Quand vous cliquez sur Actions:
```
┌─────────────────────────────┐
│ 🔍 Gérer les doublons (5)  │
│ ─────────────────────────  │
│ 📄 Exporter CSV            │
│ 📑 Exporter PDF            │
└─────────────────────────────┘
```

### Dans la fenêtre de gestion:
```
┌─────────────────────────────────────────────────┐
│  🔍 Gestion des Doublons - Produits       [✖]  │
├─────────────────────────────────────────────────┤
│  📊 Statistiques                                │
│  [📚 3 groupes] [⚠️ 5 doublons] [✓ 3 sélect.]  │
├─────────────────────────────────────────────────┤
│  ⚡ Actions Rapides                             │
│  [Tout sélect.] [Tout désel.] [Garder orig.]   │
├─────────────────────────────────────────────────┤
│  📦 Groupes de Doublons                        │
│  ▼ [✓] Laptop Pro [3 éléments] [2 doublons]   │
│     ⭐ ORIGINAL (le plus ancien)                │
│     📋 DOUBLON 1                                │
│     📋 DOUBLON 2                                │
└─────────────────────────────────────────────────┘
```

---

## 📞 Si ça ne marche toujours pas

Envoyez-moi:

1. **Capture d'écran** de la page Produits
2. **Console du navigateur** (F12 → Console → copier les erreurs)
3. **Terminal** où tourne `ng serve` (copier les dernières lignes)

Je vais diagnostiquer le problème immédiatement!

---

## ✅ Checklist Finale

- [ ] L'application compile sans erreur
- [ ] Je vois la page Produits
- [ ] Je vois le bouton "Actions" en haut à droite
- [ ] Le menu "Actions" s'ouvre quand je clique
- [ ] Je vois "Gérer les doublons" dans le menu
- [ ] Un nombre apparaît entre parenthèses si j'ai des doublons
- [ ] La fenêtre de gestion s'ouvre correctement
- [ ] Je peux développer les groupes de doublons
- [ ] Je peux sélectionner une action pour chaque groupe
- [ ] Je peux supprimer les doublons

Si TOUTES les cases sont cochées: 🎉 **SUCCÈS!**

Si au moins UNE case n'est pas cochée: 📞 Contactez-moi avec les détails!
