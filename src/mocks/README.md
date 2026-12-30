# API simulée (MSW)

Les réponses simulées reproduisent l’API Iris décrite dans `server/docs/api/openapi.yaml`. Elles sont destinées au développement de l’interface et ne remplacent pas les tests.

## Activation

Définir la variable d’environnement :

```bash
VITE_USE_MOCKS=true
```

En développement, `src/main.jsx` démarre automatiquement les réponses simulées lorsque cette variable vaut `true`.

Sans `VITE_USE_MOCKS=true`, les requêtes partent vers l’API réelle.

## Préfixe de l’API

Par défaut, les gestionnaires interceptent `*/api/v1/*`. Pour changer le préfixe :

```bash
VITE_MOCKS_API_PREFIX=/api/v1
```

## Organisation

- `handlers/` : un fichier de gestionnaires MSW par domaine fonctionnel.
- `fixtures/` : données de démonstration par domaine.
- `lib/response.js` : fonctions de réponse (succès, liste paginée, erreurs normalisées).
- `browser.js` : configuration du service worker MSW.

Chaque personne modifie uniquement les gestionnaires et les données de son domaine afin de limiter les conflits lors des fusions.
