# 🔍 Test - Validation Unicité Noms Catégories

## ✅ Corrections Appliquées

### 1. **Import RxJS `of`** 
```typescript
// ✅ Ajout de 'of' dans les imports
import { Observable, map, of, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
```

### 2. **Validateur Asynchrone Amélioré**
```typescript
uniqueNameValidator(control: AbstractControl): Observable<ValidationErrors | null> {
  if (!control.value) {
    return of(null);  // ✅ Utilise of() au lieu de new Observable()
  }

  const excludeId = this.data.category?.id;
  
  return this.categoryService.isCategoryNameUnique(control.value, excludeId).pipe(
    map(isUnique => {
      console.log('Category validation:', control.value, 'isUnique:', isUnique, 'excludeId:', excludeId);
      return isUnique ? null : { nameNotUnique: true };
    })
  );
}
```

### 3. **Service avec Logs de Debug**
```typescript
isCategoryNameUnique(name: string, excludeId?: string): Observable<boolean> {
  return this.http.get<Category[]>(this.apiUrl).pipe(
    map(categories => {
      const lowerName = name.toLowerCase().trim();
      const isDuplicate = categories.some(c => {
        const isSameName = c.name.toLowerCase().trim() === lowerName;
        const isDifferentId = c.id !== excludeId;
        console.log('Checking:', c.name, 'ID:', c.id, 'excludeId:', excludeId);
        return isSameName && isDifferentId;
      });
      console.log('Name:', name, 'isDuplicate:', isDuplicate);
      return !isDuplicate;
    })
  );
}
```

---

## 🧪 Scénarios de Test

### Test 1 : Création avec Nom Doublon
**Action** :
1. Ouvrir "Gestion des Catégories"
2. Cliquer "+ Nouvelle Catégorie"
3. Entrer "Electronics" (nom existant)
4. Remplir description, icône, couleur

**Résultat Attendu** :
- ❌ Message d'erreur : "Ce nom de catégorie existe déjà"
- ❌ Bouton "Créer" désactivé
- 🔍 Console : `isDuplicate: true, isUnique: false`

**Résultat Actuel** :
- ✅ **DOIT AFFICHER L'ERREUR**

---

### Test 2 : Création avec Nom Unique
**Action** :
1. Ouvrir "Gestion des Catégories"
2. Cliquer "+ Nouvelle Catégorie"
3. Entrer "Gaming" (nom unique)
4. Remplir description, icône, couleur

**Résultat Attendu** :
- ✅ Pas d'erreur de doublon
- ✅ Bouton "Créer" activé
- 🔍 Console : `isDuplicate: false, isUnique: true`

**Résultat Actuel** :
- ✅ **DOIT FONCTIONNER**

---

### Test 3 : Édition - Garder le Même Nom
**Action** :
1. Ouvrir "Gestion des Catégories"
2. Éditer "Electronics"
3. Garder le nom "Electronics"
4. Modifier la description

**Résultat Attendu** :
- ✅ Pas d'erreur de doublon (excludeId = "electronics-id")
- ✅ Bouton "Modifier" activé
- 🔍 Console : `excludeId: "1", isSameName: true, isDifferentId: false`

**Résultat Actuel** :
- ✅ **DOIT FONCTIONNER** (l'ID est exclu)

---

### Test 4 : Édition - Changer vers Nom Doublon
**Action** :
1. Ouvrir "Gestion des Catégories"
2. Éditer "Accessories"
3. Changer le nom en "Electronics"

**Résultat Attendu** :
- ❌ Message d'erreur : "Ce nom de catégorie existe déjà"
- ❌ Bouton "Modifier" désactivé
- 🔍 Console : `isDuplicate: true, isUnique: false`

**Résultat Actuel** :
- ✅ **DOIT AFFICHER L'ERREUR**

---

### Test 5 : Édition - Changer vers Nom Unique
**Action** :
1. Ouvrir "Gestion des Catégories"
2. Éditer "Accessories"
3. Changer le nom en "Gaming Accessories"

**Résultat Attendu** :
- ✅ Pas d'erreur de doublon
- ✅ Bouton "Modifier" activé
- 🔍 Console : `isDuplicate: false, isUnique: true`

**Résultat Actuel** :
- ✅ **DOIT FONCTIONNER**

---

### Test 6 : Casse Insensible
**Action** :
1. Créer nouvelle catégorie
2. Entrer "electronics" (minuscule)

**Résultat Attendu** :
- ❌ Message d'erreur (équivaut à "Electronics")
- 🔍 Console : Comparaison avec `toLowerCase()`

**Résultat Actuel** :
- ✅ **DOIT DÉTECTER LE DOUBLON**

---

### Test 7 : Espaces en Début/Fin
**Action** :
1. Créer nouvelle catégorie
2. Entrer " Electronics " (avec espaces)

**Résultat Attendu** :
- ❌ Message d'erreur (équivaut à "Electronics")
- 🔍 Console : Comparaison avec `trim()`

**Résultat Actuel** :
- ✅ **DOIT DÉTECTER LE DOUBLON**

---

## 📊 Matrice de Tests

| # | Scénario | Nom Saisi | Mode | excludeId | Attendu | Status |
|---|----------|-----------|------|-----------|---------|--------|
| 1 | Nom existant | "Electronics" | create | undefined | ❌ Erreur | À tester |
| 2 | Nom unique | "Gaming" | create | undefined | ✅ Valide | À tester |
| 3 | Même nom édition | "Electronics" | edit | "1" | ✅ Valide | À tester |
| 4 | Doublon édition | "Electronics" | edit | "2" | ❌ Erreur | À tester |
| 5 | Unique édition | "Gaming" | edit | "2" | ✅ Valide | À tester |
| 6 | Casse différente | "electronics" | create | undefined | ❌ Erreur | À tester |
| 7 | Avec espaces | " Electronics " | create | undefined | ❌ Erreur | À tester |

---

## 🔍 Comment Debugger

### Ouvrir Console Chrome
1. F12 → Console
2. Observer les logs pendant la frappe

### Logs Attendus - Création
```
Checking category: Electronics ID: 1 excludeId: undefined
isSameName: true isDifferentId: true
Name: Electronics isDuplicate: true returning isUnique: false
Category name validation: Electronics isUnique: false excludeId: undefined
```

### Logs Attendus - Édition (même nom)
```
Checking category: Electronics ID: 1 excludeId: 1
isSameName: true isDifferentId: false
Name: Electronics isDuplicate: false returning isUnique: true
Category name validation: Electronics isUnique: true excludeId: 1
```

---

## 🐛 Problèmes Possibles

### Si la validation ne se déclenche pas :
1. ✅ Vérifier que `updateOn` n'est pas sur 'submit'
2. ✅ Vérifier que le validateur est bien async (3ème paramètre)
3. ✅ Vérifier les imports RxJS

### Si le doublon n'est pas détecté :
1. ✅ Vérifier `toLowerCase()` et `trim()`
2. ✅ Vérifier la comparaison `c.id !== excludeId`
3. ✅ Vérifier le type de l'ID (string vs number)

### Si l'édition bloque :
1. ✅ Vérifier que `excludeId` est bien passé
2. ✅ Vérifier la comparaison stricte `!==`
3. ✅ Vérifier que l'ID est cohérent

---

## 📝 Code de Vérification Rapide

### Dans la Console Chrome
```javascript
// Vérifier les catégories actuelles
fetch('http://localhost:3000/categories')
  .then(r => r.json())
  .then(cats => console.table(cats));

// Tester la comparaison
const categories = [
  { id: '1', name: 'Electronics' },
  { id: '2', name: 'Accessories' }
];

const testName = 'electronics';
const excludeId = '1';
const lowerName = testName.toLowerCase().trim();

const isDuplicate = categories.some(c => {
  const isSameName = c.name.toLowerCase().trim() === lowerName;
  const isDifferentId = c.id !== excludeId;
  console.log(c.name, 'isSameName:', isSameName, 'isDifferentId:', isDifferentId);
  return isSameName && isDifferentId;
});

console.log('isDuplicate:', isDuplicate);
// Attendu: false (car excludeId = '1' exclut Electronics)
```

---

## ✅ Checklist Finale

- [ ] Logs apparaissent dans la console
- [ ] Création refuse les doublons
- [ ] Création accepte les noms uniques
- [ ] Édition permet de garder le même nom
- [ ] Édition refuse de changer vers un doublon
- [ ] Casse insensible (Electronics = electronics)
- [ ] Trim des espaces fonctionne
- [ ] Message d'erreur s'affiche en français
- [ ] Bouton "Créer"/"Modifier" se désactive si erreur

---

## 🎯 Prochaine Étape

1. **Tester en local** : `ng serve`
2. **Ouvrir la console** : F12
3. **Tester les scénarios** ci-dessus
4. **Vérifier les logs** pour debug
5. **Confirmer que ça fonctionne** ✅

Si ça ne fonctionne toujours pas, vérifier :
- Le serveur JSON est bien lancé (`json-server --watch db.json`)
- L'API retourne bien les catégories
- Les IDs dans db.json sont bien des strings
