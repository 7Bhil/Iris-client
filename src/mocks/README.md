# Mocks API (MSW)

Les mocks simulent l'API Iris decrite dans `server/docs/api/openapi.yaml`. Ils sont destines au developpement frontend et ne remplacent pas les tests.

## Activation

Definir la variable d'environnement :

```bash
VITE_USE_MOCKS=true
```

Puis appeler `startMocks()` avant le rendu React, par exemple dans `src/main.jsx` :

```js
import { startMocks } from './mocks/enableMocks'

startMocks().then(() => {
  // createRoot(...).render(...)
})
```

Sans `VITE_USE_MOCKS=true`, `startMocks()` ne fait rien et les requetes partent vers l'API reelle.

## Prefixe API

Par defaut, les handlers interceptent `*/api/v1/*`. Pour changer le prefixe :

```bash
VITE_MOCKS_API_PREFIX=/api/v1
```

## Organisation

- `handlers/` : un fichier de handlers MSW par domaine fonctionnel.
- `fixtures/` : donnees de demonstration par domaine.
- `lib/response.js` : helpers de reponse (succes, liste paginee, erreurs normalisees).
- `browser.js` : configuration du service worker MSW.

Chaque developpeur modifie uniquement les handlers et fixtures de son domaine pour limiter les conflits de fusion.
