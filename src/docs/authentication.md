
# Documentation du système d'authentification IRIS

## 1. Présentation

Le système d'authentification IRIS permet de gérer l'accès des utilisateurs à l'application.

Il prend en charge :
- La connexion d'un utilisateur.
- La gestion de la session.
- La restauration de la session après rechargement.
- Le rafraîchissement automatique des tokens.
- La gestion des erreurs réseau.
- La déconnexion.

## 2. Architecture

Les fichiers liés à l'authentification sont organisés comme suit :

```text
src/
├── auth/
│   ├── AuthContext.jsx
│   ├── authApi.js
│   ├── session.js
│   ├── useAuth.js
│   ├── session.test.js
│   ├── authApi.test.js
│   └── AuthContext.test.jsx
├── components/
│   ├── ProtectedRoute.jsx
│   └── LogoutButton.jsx
├── pages/
│   └── LoginPage.jsx
```

## 3. Gestion de la session

Le fichier `session.js` centralise les opérations de session :

- `createSessionFromResponse()` : construit une session à partir de la réponse API.
- `saveSession()` : enregistre la session.
- `getSession()` : récupère la session enregistrée.
- `isAccessTokenExpired()` : vérifie l'expiration du token.
- `clearSession()` : supprime la session.

La session est enregistrée dans `sessionStorage` sous la clé `iris_session`.

## 4. AuthContext

Le fichier `AuthContext.jsx` centralise l'état d'authentification.

Il expose notamment :

- `user` : utilisateur connecté.
- `session` : informations de session.
- `status` : état de l'authentification.
- `isAuthenticated` : indique si l'utilisateur possède une session valide.
- `signIn()` : connecte un utilisateur.
- `signOut()` : déconnecte l'utilisateur.
- `refreshSession()` : renouvelle la session.

Les composants utilisent le hook `useAuth()` pour accéder à ces informations.

## 5. Rafraîchissement des tokens

Le système programme le rafraîchissement du token avant son expiration.

Lorsqu'un rafraîchissement est nécessaire :
1. Le refresh token est envoyé à l'API.
2. L'API retourne une nouvelle session.
3. La nouvelle session est enregistrée.
4. L'état d'authentification est actualisé.

Les appels simultanés de rafraîchissement sont mutualisés afin d'éviter plusieurs requêtes identiques.

## 6. Gestion hors ligne

Le système écoute les événements `online` et `offline` du navigateur.

Lorsque la connexion Internet est interrompue :
- Une session encore valide peut être conservée.
- Un token expiré ne permet pas d'accéder aux routes protégées.
- Un rafraîchissement impossible à cause du réseau conserve la session locale si elle est encore valide.

Lorsque la connexion revient, le système vérifie si un rafraîchissement est nécessaire.

## 7. Protection des routes

Le composant `ProtectedRoute.jsx` protège les pages privées.

- Un utilisateur authentifié peut accéder au tableau de bord.
- Un utilisateur non authentifié est redirigé vers `/login`.
- Pendant la restauration de la session, un écran de chargement est affiché.

Après connexion, l'utilisateur est redirigé vers la page qu'il souhaitait initialement consulter.

## 8. Déconnexion

La fonction `signOut()` :
- Supprime immédiatement la session locale.
- Réinitialise les informations de l'utilisateur.
- Tente d'informer l'API de la déconnexion.

La déconnexion locale reste effective même si le serveur est indisponible.

## 9. Tests automatisés

Les tests sont exécutés avec Vitest et React Testing Library.

Ils couvrent notamment :
- La création et la validation des sessions.
- La connexion et les erreurs API.
- La restauration de session.
- Le rafraîchissement des tokens.
- La prévention des rafraîchissements simultanés.
- La gestion hors ligne.
- La déconnexion.
- La protection des routes.

Commande d'exécution :

```bash
npm run test:run
```

## 10. Environnement de développement

Pour activer les API simulées avec MSW, configurer le fichier `.env` :

```env
VITE_USE_MOCKS=true
```

Les simulations sont réservées au développement. En production, l'application doit être configurée avec une véritable API d'authentification.

## 11. Commandes utiles

Lancer le projet :

```bash
npm run dev
```

Exécuter les tests :

```bash
npm run test:run
```

Construire le projet :

```bash
npm run build
```

Prévisualiser le build :

```bash
npm run preview
```
