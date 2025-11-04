# 🎯 Guide d'utilisation - Gestion des Doublons

## 📋 Résumé

Votre application dispose maintenant d'un système professionnel de détection et gestion des doublons pour les produits et catégories.

## 🔍 Où trouver la fonctionnalité?

### Dans la page Produits:

1. Cliquez sur le bouton **"Actions"** (icône avec 3 points verticaux)
2. Dans le menu déroulant, cliquez sur **"Gérer les doublons"**
3. Si des doublons existent, un badge rouge affichera le nombre entre parenthèses: **(3)**

### Dans la page Catégories:

1. Même procédure: Bouton **"Actions"** → **"Gérer les doublons"**
2. Le badge rouge indique le nombre de doublons détectés

## 🎨 Interface de gestion

Lorsque vous ouvrez le gestionnaire de doublons, vous verrez:

### 📊 Statistiques (en haut)
- **Groupes de doublons**: Nombre de noms en double
- **Total doublons**: Nombre total d'éléments en double
- **Sélectionnés**: Nombre de groupes que vous avez sélectionnés pour traitement

### ⚡ Actions Rapides
- **Tout sélectionner**: Sélectionne tous les groupes
- **Tout désélectionner**: Désélectionne tous les groupes
- **Garder tous les originaux**: Configure tous les groupes pour garder l'original
- **Fusionner tous**: Configure tous les groupes pour fusionner

### 📦 Groupes de doublons (panels expansibles)

Chaque groupe affiche:
- ✅ Checkbox pour sélectionner/désélectionner
- 📛 Nom du produit/catégorie
- 🔢 Nombre total d'éléments
- ⚠️ Nombre de doublons

Cliquez sur un groupe pour le développer et voir:

#### 🌟 ORIGINAL (carte verte)
- Le plus ancien élément (créé en premier)
- Marqué avec une étoile ⭐
- Badge "À conserver"
- Tous les détails: Nom, Prix, Quantité, Date, ID

#### 📋 DOUBLONS (cartes orange)
- Tous les autres éléments avec le même nom
- Numérotés: DOUBLON 1, DOUBLON 2, etc.
- Badge coloré selon l'action choisie:
  - 🔴 **"À supprimer"** (rouge)
  - 🔵 **"À conserver"** (bleu)
  - 🟣 **"À fusionner"** (violet)

### 🎬 3 Actions disponibles par groupe

Pour chaque groupe, choisissez:

1. **⭐ Garder l'original et supprimer les doublons**
   - Conserve uniquement le plus ancien
   - Supprime tous les doublons
   - ✅ **Recommandé dans la plupart des cas**

2. **✅ Garder tous les éléments (ne rien faire)**
   - Ne touche à rien
   - Utile si ce ne sont pas vraiment des doublons

3. **🔄 Fusionner en un seul élément**
   - Fusionne les informations
   - Supprime les doublons après fusion
   - ⚠️ Fonctionnalité avancée

## 📝 Procédure recommandée

### Étape 1: Ouvrir le gestionnaire
```
Page Produits/Catégories → Bouton "Actions" → "Gérer les doublons"
```

### Étape 2: Examiner les groupes
- Développez chaque groupe pour voir les détails
- Comparez l'ORIGINAL avec les DOUBLONS
- Vérifiez les dates, prix, quantités

### Étape 3: Choisir les actions
- **Pour chaque groupe**, sélectionnez l'action appropriée
- Ou utilisez **"Garder tous les originaux"** pour un traitement rapide

### Étape 4: Sélectionner les groupes à traiter
- Cochez les groupes que vous voulez traiter
- Décochez ceux que vous voulez ignorer

### Étape 5: Confirmer
- Cliquez sur **"Supprimer X doublon(s)"**
- Confirmez dans la fenêtre de confirmation
- ✅ Les doublons sont supprimés!

## 🧪 Tester avec des données d'exemple

J'ai ajouté des doublons de test dans votre base de données:

**Produits en double:**
- Laptop Pro (2 versions)
- Wireless Mouse (2 versions)
- 4K Monitor (2 versions)

**Catégories en double:**
- Electronics (2 versions)
- Accessories (2 versions)

Pour les voir:
1. **Redémarrez votre serveur Angular** si nécessaire
2. Allez sur la page **Produits**
3. Cliquez sur **Actions → Gérer les doublons**
4. Vous devriez voir **3 groupes de doublons** avec **3 doublons au total**

## 🔧 Détection intelligente

Le système détecte les doublons de manière intelligente:

- ✅ **Case-insensitive**: "Laptop Pro" = "laptop pro" = "LAPTOP PRO"
- ✅ **Ignore les espaces**: "Laptop Pro" = "Laptop  Pro"
- ✅ **Garde le plus ancien**: L'original est toujours celui créé en premier
- ✅ **Groupement automatique**: Tous les doublons d'un même nom sont regroupés

## 💡 Cas d'usage

### 1. Nettoyage après import
Si vous avez importé des données avec des doublons:
```
Actions → Gérer les doublons → Garder tous les originaux → Supprimer
```

### 2. Vérification manuelle
Pour examiner chaque doublon individuellement:
```
Actions → Gérer les doublons → Développer chaque groupe → Choisir l'action → Supprimer
```

### 3. Conservation temporaire
Pour garder les doublons temporairement:
```
Actions → Gérer les doublons → Garder tous les éléments
```

## ⚠️ Avertissements

- ⚠️ **La suppression est irréversible**: Assurez-vous de votre choix avant de confirmer
- ⚠️ **Double confirmation**: Le système demande toujours une confirmation avant suppression
- ⚠️ **Backup recommandé**: Faites une sauvegarde de `db.json` avant toute opération massive

## 🚀 Commandes utiles

### Ajouter des doublons de test
```bash
node add-duplicates.js
```

### Voir le nombre de produits/catégories
```bash
# Compter les produits
cat db.json | grep "\"name\":" | wc -l

# Compter les catégories
cat db.json | grep -A 1 "categories" | grep "\"name\":" | wc -l
```

### Backup de la base de données
```bash
# Windows
copy db.json db.json.backup

# Linux/Mac
cp db.json db.json.backup
```

## 🎓 Exemple complet

Voici un exemple de workflow typique:

```
1. J'ai importé 1000 produits depuis un fichier CSV
2. Je remarque que certains noms sont en double
3. Je vais sur "Produits" → "Actions" → "Gérer les doublons"
4. Je vois: "15 groupes de doublons détectés (28 doublons)"
5. Je clique sur "Garder tous les originaux"
6. Je vérifie rapidement 2-3 groupes en les développant
7. Je clique sur "Supprimer 28 doublon(s)"
8. Je confirme
9. ✅ Ma base est propre! Il reste 972 produits uniques
```

## 📞 Support

Si vous avez des questions ou des problèmes:
1. Vérifiez que le serveur json-server est bien démarré sur le port 3000
2. Vérifiez que l'application Angular est compilée et démarrée
3. Consultez la console du navigateur (F12) pour les erreurs éventuelles

## 🎉 Fonctionnalités bonus

- 📊 **Statistiques en temps réel**: Les compteurs se mettent à jour automatiquement
- 🎨 **Code couleur**: Vert = Original, Orange = Doublon
- 🔍 **Détails complets**: Tous les champs sont affichés pour comparaison
- ⚡ **Actions rapides**: Gagnez du temps avec les boutons d'action globale
- 📱 **Responsive**: Fonctionne sur mobile, tablette et desktop

Bonne gestion de vos doublons! 🚀
