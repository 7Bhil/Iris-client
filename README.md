# Iris-client

Interface frontend React/Vite de l’application de comptabilité Iris.

## Prérequis

- Node.js 20 ou supérieur
- npm

## Installation

```bash
npm install
```

## Commandes

```bash
npm run dev       # serveur de développement
npm run build     # build de production
npm run preview   # prévisualiser le build
npm run lint      # vérifier le code
npm test          # exécuter les tests
```

## Prévisualiser la balance comptable

Depuis le serveur de développement :

```text
http://localhost:5173/balance-preview.html
```

Cette page présente les états nominal, déséquilibré, chargement, vide et erreur à partir de données fictives.

## Structure principale

- `src/main.jsx` : démarrage React
- `src/App.jsx` : écran principal actuellement fourni par le scaffold
- `src/features/` : écrans et logique regroupés par fonctionnalité métier
- `src/mocks/` : données et API simulées avec MSW
- `public/` : fichiers servis directement par Vite
- `balance-preview.html` : page de démonstration isolée de la balance

## API simulée

Pour activer les mocks MSW en développement :

```bash
VITE_USE_MOCKS=true npm run dev
```

Le préfixe des appels simulés vaut `/api/v1` par défaut. Il peut être modifié avec :

```bash
VITE_MOCKS_API_PREFIX=/api/v1
```

Les informations détaillées sur l’organisation des mocks sont disponibles dans [`src/mocks/README.md`](src/mocks/README.md).

## Style

La base visuelle utilise Tailwind CSS et des variables CSS centralisées dans `src/index.css`. Les couleurs disponibles sont déclarées dans `tailwind.config.js` : `background`, `foreground`, `card`, `primary`, `secondary`, `muted`, `border`, `destructive`, `success` et `warning`.

Pour les nouvelles interfaces, privilégier :

- les tokens Tailwind plutôt que des couleurs fixes ;
- les composants spécifiques sous `src/features/<domaine>/` ;
- les états chargement, erreur, vide, succès et désactivé ;
- les états `hover`, `focus-visible` et l’affichage mobile ;
- le thème sombre via les classes `.dark`.
