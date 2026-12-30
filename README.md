# Iris-client

Interface cliente de l’application de comptabilité Iris, développée avec React et Vite.

## Prérequis

- Node.js 20 ou supérieur
- npm

## Installation

```bash
npm install
```

## Commandes

```bash
npm run dev       # démarrer le serveur de développement
npm run build     # compiler l’application pour la production
npm run preview   # prévisualiser la compilation de production
npm run lint      # vérifier la qualité du code
npm test          # exécuter les tests automatisés
```

## Prévisualiser la balance comptable

Depuis le serveur de développement :

```text
http://localhost:5173/balance-preview.html
```

Cette page présente les états normal, déséquilibré, en chargement, vide et en erreur à partir de données fictives.

## Structure principale

- `src/main.jsx` : démarrage React
- `src/App.jsx` : écran principal actuellement fourni par la structure initiale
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

- les couleurs définies dans le système de conception plutôt que des couleurs fixes ;
- les composants spécifiques sous `src/features/<domaine>/` ;
- les états chargement, erreur, vide, succès et désactivé ;
- les états de survol (`hover`), de mise au point clavier (`focus-visible`) et l’affichage mobile ;
- le thème sombre via les classes `.dark`.
