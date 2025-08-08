# Translation Manager

Une application web simple et efficace pour gérer les traductions de fichiers JSON, équivalente à POEditor.com mais allégée.

## 🚀 Fonctionnalités

- **Gestion des projets** : Création, modification et suppression de projets de traduction
- **Import/Export JSON** : Import et export de fichiers JSON de traduction
- **Éditeur web** : Interface intuitive pour éditer les traductions
- **Recherche et filtrage** : Recherche rapide dans les clés et valeurs
- **Statistiques de progression** : Suivi du pourcentage de traduction par langue
- **Support multi-langues** : Gestion de plusieurs langues cibles

## 🛠️ Stack Technique

- **Frontend** : Next.js 14 avec App Router, TypeScript, Tailwind CSS
- **Backend** : NestJS (TypeScript)
- **Stockage** : Fichiers JSON locaux
- **Monorepo** : Nx

## 📦 Installation

1. **Cloner le repository**

   ```bash
   git clone <repository-url>
   cd cf-trad
   ```

2. **Installer les dépendances**

   ```bash
   npm install
   ```

3. **Démarrer l'API backend**

   ```bash
   npx nx serve api
   ```

   L'API sera disponible sur `http://localhost:3001`

4. **Démarrer l'application frontend**
   ```bash
   npx nx serve web
   ```
   L'application sera disponible sur `http://localhost:4200`

## 🎯 Utilisation

### Création d'un projet

1. Accédez à l'application web
2. Cliquez sur "Create Project"
3. Remplissez les informations :
   - **Nom du projet** : Nom descriptif
   - **Langue source** : Langue de référence (ex: `en`)
   - **Langues cibles** : Langues à traduire (ex: `fr, de, es`)

### Import de traductions

1. Ouvrez votre projet
2. Cliquez sur "Import"
3. Sélectionnez la langue
4. Uploadez un fichier JSON avec la structure :
   ```json
   {
     "hello": "Hello",
     "bye": "Goodbye",
     "welcome": "Welcome"
   }
   ```

### Édition des traductions

1. Dans l'éditeur, vous verrez un tableau avec :
   - **Clé** : Identifiant de la traduction
   - **Source** : Valeur dans la langue source
   - **Langues cibles** : Champs d'édition pour chaque langue
2. Modifiez directement les valeurs dans les champs
3. Les traductions complétées sont mises en évidence en vert

### Export des traductions

1. **Export par langue** : Cliquez sur l'icône d'export à côté du nom de la langue
2. **Export complet** : Cliquez sur "Export All" pour obtenir toutes les langues

### Ajout de nouvelles clés

1. Cliquez sur "Add Key"
2. Entrez la clé et la valeur source
3. La nouvelle clé apparaîtra dans le tableau

### Recherche

Utilisez la barre de recherche pour filtrer les traductions par :

- Clé de traduction
- Contenu de la valeur source
- Contenu des traductions

## 📁 Structure des données

### Projets

Les projets sont stockés dans `data/projects.json` :

```json
[
  {
    "id": "uuid",
    "name": "Mon Projet",
    "sourceLanguage": "en",
    "targetLanguages": ["fr", "de"],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### Données de projet

Chaque projet a son fichier de données dans `data/{projectId}.json` :

```json
{
  "project": {
    /* informations du projet */
  },
  "translations": [
    {
      "key": "hello",
      "sourceValue": "Hello",
      "translations": {
        "fr": "Bonjour",
        "de": "Hallo"
      },
      "isTranslated": {
        "fr": true,
        "de": true
      }
    }
  ]
}
```

## 🔧 API Endpoints

### Projets

- `GET /api/projects` - Liste tous les projets
- `POST /api/projects` - Crée un nouveau projet
- `GET /api/projects/:id` - Récupère un projet
- `PUT /api/projects/:id` - Met à jour un projet
- `DELETE /api/projects/:id` - Supprime un projet

### Traductions

- `POST /api/projects/:id/import` - Importe des traductions
- `PUT /api/projects/:id/translations/:key` - Met à jour une traduction
- `POST /api/projects/:id/keys` - Ajoute une nouvelle clé
- `DELETE /api/projects/:id/keys/:key` - Supprime une clé
- `GET /api/projects/:id/export` - Exporte les traductions

## 🎨 Interface

L'interface utilise Tailwind CSS avec un design moderne et responsive :

- **Couleurs primaires** : Bleu (#3b82f6)
- **États** : Vert pour les traductions complétées
- **Responsive** : S'adapte aux écrans mobiles et desktop

## 🚀 Déploiement

### Développement

```bash
# Terminal 1 - API
npx nx serve api

# Terminal 2 - Frontend
npx nx serve web
```

### Production

```bash
# Build des applications
npx nx build api
npx nx build web

# Démarrer en production
npx nx serve api --prod
npx nx serve web --prod
```

## 📝 Notes

- L'application ne gère que les fichiers JSON
- Aucune authentification n'est implémentée
- Les données sont stockées localement dans le dossier `data/`
- L'API est accessible sur le port 3001 par défaut
- Le frontend est accessible sur le port 4200 par défaut

## 🤝 Contribution

1. Fork le projet
2. Créez une branche pour votre fonctionnalité
3. Committez vos changements
4. Poussez vers la branche
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.
# cf-trad
