# 📥 Guide d'Import CSV

## Fonctionnalité d'Import avec Détection de Doublons

L'application permet d'importer des catégories et des produits depuis des fichiers CSV avec une détection intelligente des doublons.

## 🎯 Fonctionnalités

### Détection Automatique de Doublons
- ✅ Comparaison intelligente des noms (insensible à la casse et aux espaces)
- ✅ Identification des éléments existants vs nouveaux
- ✅ Interface visuelle pour gérer les conflits

### Options d'Import
1. **Importer uniquement les nouvelles** : Ajoute seulement les éléments qui n'existent pas
2. **Tout importer et écraser** : Remplace les doublons existants avec les nouvelles données
3. **Annuler** : Annule l'import complet

## 📋 Format CSV

### Catégories
```csv
nom,description,icone,couleur
"Électronique","Appareils électroniques","computer","linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
"Audio","Équipements audio","headset","linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
```

**Colonnes requises** :
- `nom` : Nom de la catégorie (obligatoire, unique)
- `description` : Description de la catégorie
- `icone` : Icône Material (computer, headset, keyboard, etc.)
- `couleur` : Dégradé CSS (linear-gradient)

**Icônes Material disponibles** :
- `computer`, `headset`, `keyboard`, `mouse`, `memory`
- `router`, `print`, `camera`, `storage`, `cable`

### Produits
```csv
nom,description,prix,quantité,catégorie,statut
"Souris Gaming","Souris RGB",49.99,50,"Accessoires PC","active"
"Clavier Mécanique","Clavier Cherry MX",129.99,30,"Accessoires PC","active"
```

**Colonnes requises** :
- `nom` : Nom du produit (obligatoire)
- `description` : Description du produit
- `prix` : Prix unitaire (nombre décimal, ex: 49.99)
- `quantité` : Stock disponible (nombre entier)
- `catégorie` : Nom de la catégorie (doit exister)
- `statut` : État du produit (`active`, `inactive`, `discontinued`)

## 🚀 Utilisation

### 1. Préparer votre fichier CSV
- Utilisez les exemples fournis : `example-import-categories.csv` ou `example-import-products.csv`
- Respectez le format avec des guillemets pour les valeurs contenant des virgules
- Encodage recommandé : **UTF-8**

### 2. Importer
1. Cliquez sur **Actions** → **Importer CSV**
2. Sélectionnez votre fichier CSV
3. L'application analyse automatiquement le fichier

### 3. Gérer les doublons (si détectés)
Le dialogue affiche :
- ✅ **Nombre de nouvelles entrées** à ajouter
- ⚠️ **Nombre de doublons** détectés
- 📋 **Liste détaillée** des conflits

**Options disponibles** :
- **Importer uniquement les nouvelles** : Ajoute seulement les XX nouvelles entrées
- **Tout importer et écraser** : Remplace les doublons + ajoute les nouvelles (XX total)
- **Annuler** : Annule l'import

### 4. Confirmation
Un message de succès indique :
- Nombre d'éléments importés avec succès
- Nombre d'erreurs (le cas échéant)

## ⚠️ Points d'Attention

### Doublons
- Un doublon est détecté si le **nom** est identique (insensible à la casse)
- Exemple : "Électronique", "électronique", "  ÉLECTRONIQUE  " sont considérés comme doublons

### Catégories pour Produits
- Lors de l'import de produits, les catégories mentionnées **doivent déjà exister**
- Si une catégorie n'existe pas, le produit sera quand même importé (à vérifier)

### Validation
- Les noms doivent contenir au moins une lettre (pas uniquement des chiffres)
- Les prix doivent être positifs
- Les quantités doivent être >= 0

## 📝 Exemples de Fichiers

### example-import-categories.csv
Fichier d'exemple pour importer 5 catégories de test

### example-import-products.csv
Fichier d'exemple pour importer 5 produits de test

## 🛠️ Résolution de Problèmes

### "Fichier CSV invalide ou corrompu"
- Vérifiez l'encodage du fichier (UTF-8 recommandé)
- Assurez-vous que les guillemets sont bien fermés
- Vérifiez qu'il n'y a pas de caractères spéciaux non échappés

### "Le fichier CSV ne contient aucune donnée"
- Le fichier doit contenir au moins 2 lignes (en-tête + 1 ligne de données)
- Vérifiez qu'il n'y a pas de lignes vides en début de fichier

### Les doublons ne sont pas détectés
- La détection se base sur le nom uniquement
- Vérifiez que les noms sont bien identiques

## 💡 Bonnes Pratiques

1. **Testez d'abord** : Importez avec l'option "uniquement les nouvelles" pour vérifier
2. **Sauvegardez** : Exportez vos données avant un import massif
3. **Vérifiez** : Après l'import, utilisez "Gérer les doublons" pour vérifier
4. **Format cohérent** : Utilisez toujours le même format de dégradés pour les couleurs

## 🎨 Gradients Prédéfinis

Pour les catégories, utilisez ces dégradés :
```
Violet : linear-gradient(135deg, #667eea 0%, #764ba2 100%)
Rose   : linear-gradient(135deg, #f093fb 0%, #f5576c 100%)
Bleu   : linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)
Vert   : linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)
Orange : linear-gradient(135deg, #fa709a 0%, #fee140 100%)
Cyan   : linear-gradient(135deg, #30cfd0 0%, #330867 100%)
Pastel : linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)
Rose L : linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)
```
