# 🧪 Test de la Fonctionnalité d'Import CSV

## Scénario de Test Complet

### Préparation
1. ✅ L'application est lancée sur http://localhost:4200
2. ✅ Accédez à la page "Catégories"
3. ✅ Vérifiez le nombre actuel de catégories

### Test 1 : Import avec Doublons
**Objectif** : Tester la détection de doublons

1. Cliquez sur **Actions** → **Importer CSV**
2. Sélectionnez le fichier `example-import-categories.csv`
3. **Résultat attendu** :
   - Dialogue "Doublons détectés lors de l'import"
   - Carte verte : X nouvelles catégories
   - Carte orange : Y doublons détectés
   - Liste des doublons avec détails

4. **Action** : Cliquez sur "Importer uniquement les nouvelles (X)"
5. **Résultat attendu** :
   - Message de succès : "X catégorie(s) importée(s) avec succès"
   - Seules les nouvelles catégories sont ajoutées
   - Les doublons restent inchangés

### Test 2 : Import sans Doublons
**Objectif** : Tester un import clean

1. Créez un fichier `test-new-categories.csv` :
```csv
nom,description,icone,couleur
"Test Category 1","Description 1","storage","linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
"Test Category 2","Description 2","cable","linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
```

2. Cliquez sur **Actions** → **Importer CSV**
3. Sélectionnez `test-new-categories.csv`
4. **Résultat attendu** :
   - Dialogue avec 2 nouvelles catégories, 0 doublons
   - Cliquez sur "Importer uniquement les nouvelles (2)"
   - Message de succès : "2 catégorie(s) importée(s) avec succès"

### Test 3 : Écraser les Doublons
**Objectif** : Tester la mise à jour des doublons

1. Modifiez `example-import-categories.csv` :
```csv
nom,description,icone,couleur
"Électronique","NOUVELLE DESCRIPTION MODIFIÉE","smartphone","linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
```

2. Importez ce fichier
3. **Résultat attendu** :
   - Dialogue avec 0 nouvelles, 1 doublon
   - Cliquez sur "Tout importer et écraser (1)"
   - La catégorie "Électronique" doit être mise à jour avec la nouvelle description et icône

### Test 4 : Fichier Vide
**Objectif** : Tester la gestion d'erreurs

1. Créez un fichier `empty.csv` vide ou avec uniquement l'en-tête
2. Importez ce fichier
3. **Résultat attendu** :
   - Dialogue "Fichier vide"
   - Message : "Le fichier CSV ne contient aucune donnée."

### Test 5 : Fichier Invalide
**Objectif** : Tester la validation

1. Créez un fichier `invalid.csv` avec des données mal formatées
2. Importez ce fichier
3. **Résultat attendu** :
   - Dialogue "Erreur d'import"
   - Message : "Le fichier CSV est invalide ou corrompu."

### Test 6 : Annulation
**Objectif** : Tester l'annulation

1. Importez `example-import-categories.csv`
2. Dans le dialogue, cliquez sur **Annuler**
3. **Résultat attendu** :
   - Dialogue fermé
   - Aucune modification dans la base de données

### Test 7 : Accessibilité
**Objectif** : Vérifier l'accessibilité

1. Ouvrez le dialogue d'import
2. **Vérifiez** :
   - ✅ Focus automatique dans le dialogue
   - ✅ Navigation au clavier (Tab)
   - ✅ Fermeture avec Échap
   - ✅ Pas d'erreur aria-hidden dans la console

### Test 8 : Responsive
**Objectif** : Tester sur mobile

1. Ouvrez DevTools (F12)
2. Activez le mode mobile (Ctrl+Shift+M)
3. Sélectionnez "iPhone 12 Pro"
4. Importez un fichier
5. **Vérifiez** :
   - ✅ Dialogue s'adapte à l'écran
   - ✅ Cartes en colonne unique
   - ✅ Boutons empilés verticalement
   - ✅ Texte lisible

## ✅ Checklist de Validation

### Interface
- [ ] Bouton "Importer CSV" visible dans le menu Actions
- [ ] Icône "upload_file" affichée
- [ ] Tooltip correct au survol
- [ ] Menu se ferme après clic

### Dialogue de Doublons
- [ ] Titre correct
- [ ] Bouton de fermeture (X) fonctionne
- [ ] Carte verte pour nouvelles entrées
- [ ] Carte orange pour doublons
- [ ] Liste des doublons scrollable
- [ ] Détails complets affichés
- [ ] Compteurs corrects

### Actions
- [ ] "Importer uniquement les nouvelles" fonctionne
- [ ] "Tout importer et écraser" fonctionne
- [ ] "Annuler" ferme sans importer
- [ ] Bouton désactivé si 0 nouvelles entrées

### Feedback
- [ ] Message de succès affiché
- [ ] Compteur d'imports correct
- [ ] Compteur d'erreurs si applicable
- [ ] Type de dialogue correct (success/error)

### Erreurs Gérées
- [ ] Fichier invalide détecté
- [ ] Fichier vide détecté
- [ ] Erreurs réseau gérées
- [ ] Aucun crash

### Accessibilité
- [ ] Aria-labels présents
- [ ] Focus management correct
- [ ] Pas d'erreurs aria-hidden
- [ ] Navigation clavier complète

### Responsive
- [ ] Mobile (320px-767px) : OK
- [ ] Tablet (768px-1023px) : OK
- [ ] Desktop (1024px+) : OK

## 📊 Résultats Attendus

### Import Réussi
```
✅ 3 catégorie(s) importée(s) avec succès
```

### Import avec Erreurs
```
⚠️ 2 catégorie(s) importée(s) avec succès, 1 erreur(s)
```

### Tous Échoués
```
❌ 0 catégorie(s) importée(s) avec succès, 5 erreur(s)
```

## 🐛 Bugs Potentiels à Surveiller

1. **Menu reste ouvert** : Le menu doit se fermer avant l'ouverture du dialogue
2. **Focus perdu** : Le focus doit retourner au bouton après fermeture
3. **Doublons non détectés** : Vérifier la comparaison insensible à la casse
4. **Parsing CSV** : Les guillemets et virgules doivent être gérés
5. **Encodage** : Les caractères spéciaux (accents) doivent être préservés

## 💡 Suggestions de Tests Avancés

### Test de Volume
- Importer 100+ catégories
- Vérifier les performances
- Tester le scroll de la liste

### Test de Caractères Spéciaux
```csv
nom,description,icone,couleur
"Électronique & Câbles","Équipements électroniques, câbles & adaptateurs","cable","linear-gradient(...)"
"Test €$£","Prix: €29.99, £24.99, $32.99","euro","linear-gradient(...)"
```

### Test de Doublons Complexes
```csv
"  Électronique  ","Description","computer","..."
"ÉLECTRONIQUE","Description","computer","..."
"électronique","Description","computer","..."
```
Tous ces 3 devraient être détectés comme doublons.

## 🎯 Critères de Succès

Pour que la fonctionnalité soit validée :
1. ✅ Tous les tests passent sans erreur
2. ✅ Aucune erreur console
3. ✅ Interface intuitive et claire
4. ✅ Gestion d'erreurs robuste
5. ✅ Accessibilité conforme
6. ✅ Responsive sur tous écrans
7. ✅ Performance acceptable (<1s pour 50 entrées)
8. ✅ Documentation complète
