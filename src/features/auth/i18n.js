export const AUTH_MESSAGES = {
  fr: {
    brandSubtitle: 'Plateforme de comptabilité et pilotage financier',
    langLabel: 'Langue de l’interface',
    secureBadge: 'Accès sécurisé • Chiffrement TLS & MFA',
    loadingLabel: 'Traitement en cours...',

    login: {
      title: 'Connexion à votre espace',
      subtitle: 'Saisissez vos identifiants professionnels pour accéder à Iris.',
      emailLabel: 'Adresse e-mail professionnelle',
      emailPlaceholder: 'prenom.nom@entreprise.com',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: 'Votre mot de passe',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      showPasswordShort: 'Afficher',
      hidePasswordShort: 'Masquer',
      forgotLink: 'Mot de passe oublié ?',
      submit: 'Se connecter',
      submitting: 'Connexion en cours...',
      emptyHint: 'Utilisez l’adresse e-mail associée à votre compte Iris.',
      invalidCredentials:
        'Identifiants invalides. Vérifiez votre adresse e-mail et votre mot de passe.',
      accountLockedTitle: 'Accès temporairement verrouillé',
      accountLockedDefault:
        'Trop de tentatives échouées. Veuillez patienter avant de réessayer.',
      retryIn: (seconds) =>
        `Nouvelle tentative possible dans ${seconds} seconde${seconds > 1 ? 's' : ''}.`,
      networkError:
        'Impossible de joindre le serveur d’authentification. Vérifiez votre connexion puis réessayez.',
    },

    mfa: {
      title: 'Vérification en deux étapes (MFA)',
      subtitle:
        'Saisissez le code à 6 chiffres généré par votre application d’authentification.',
      groupLabel: 'Code de vérification MFA à 6 chiffres',
      digitLabel: (index) => `Chiffre ${index} sur 6 du code de vérification`,
      digitsRemaining: (remaining) =>
        remaining === 0
          ? 'Les 6 chiffres sont saisis. Vous pouvez valider.'
          : `${remaining} chiffre${remaining > 1 ? 's' : ''} restant${remaining > 1 ? 's' : ''}.`,
      helper:
        'Navigation clavier : utilisez les flèches gauche/droite, Retour arrière ou collez directement les 6 chiffres.',
      submit: 'Vérifier le code',
      submitting: 'Vérification du code...',
      backToLogin: 'Retour à la connexion',
      invalidCode: 'Le code de vérification est invalide ou expiré. Réessayez.',
      incompleteCode: 'Veuillez saisir les 6 chiffres du code MFA.',
    },

    forgot: {
      title: 'Mot de passe oublié',
      subtitle:
        'Indiquez votre adresse e-mail pour recevoir les instructions de réinitialisation.',
      emailLabel: 'Adresse e-mail professionnelle',
      emailPlaceholder: 'prenom.nom@entreprise.com',
      submit: 'Envoyer le lien de réinitialisation',
      submitting: 'Envoi en cours...',
      successTitle: 'Demande prise en compte',
      successMessage:
        'Si un compte est associé à cette adresse e-mail, vous recevrez un lien de réinitialisation dans quelques instants.',
      haveTokenLink: 'J’ai déjà un code de réinitialisation',
      backToLogin: 'Retour à la connexion',
    },

    reset: {
      title: 'Réinitialiser le mot de passe',
      subtitle:
        'Définissez un nouveau mot de passe robuste pour sécuriser votre compte Iris.',
      emailLabel: 'Adresse e-mail professionnelle',
      tokenLabel: 'Jeton de réinitialisation',
      tokenPlaceholder: 'Collez le jeton reçu par e-mail',
      passwordLabel: 'Nouveau mot de passe',
      passwordPlaceholder: 'Minimum 12 caractères recommandés',
      confirmLabel: 'Confirmer le nouveau mot de passe',
      confirmPlaceholder: 'Répétez le nouveau mot de passe',
      passwordRule: 'Au moins 8 caractères (lettres, chiffres et caractères spéciaux recommandés).',
      submit: 'Enregistrer le nouveau mot de passe',
      submitting: 'Mise à jour en cours...',
      successTitle: 'Mot de passe mis à jour',
      successMessage:
        'Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter.',
      goToLogin: 'Se connecter maintenant',
      backToLogin: 'Retour à la connexion',
    },

    authenticated: {
      title: 'Session authentifiée',
      welcome: (name) => `Bienvenue, ${name}`,
      roleLabel: 'Rôle',
      scopeLabel: 'Entité active',
      mfaLabel: 'Protection MFA',
      mfaActive: 'Activée',
      mfaInactive: 'Non activée',
      logout: 'Se déconnecter',
      loggingOut: 'Déconnexion...',
    },

    validation: {
      emailRequired: 'L’adresse e-mail est obligatoire.',
      emailInvalid: 'Veuillez saisir une adresse e-mail valide.',
      passwordRequired: 'Le mot de passe est obligatoire.',
      passwordTooShort: 'Le mot de passe doit contenir au moins 8 caractères.',
      confirmRequired: 'Veuillez confirmer le nouveau mot de passe.',
      confirmMismatch: 'La confirmation du mot de passe ne correspond pas.',
      tokenRequired: 'Le jeton de réinitialisation est obligatoire.',
    },
  },

  en: {
    brandSubtitle: 'Accounting and financial management platform',
    langLabel: 'Interface language',
    secureBadge: 'Secured access • TLS & MFA protection',
    loadingLabel: 'Processing...',

    login: {
      title: 'Sign in to your workspace',
      subtitle: 'Enter your work credentials to access Iris.',
      emailLabel: 'Work email address',
      emailPlaceholder: 'first.last@company.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Your password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      showPasswordShort: 'Show',
      hidePasswordShort: 'Hide',
      forgotLink: 'Forgot password?',
      submit: 'Sign in',
      submitting: 'Signing in...',
      emptyHint: 'Use the email address registered with your Iris account.',
      invalidCredentials:
        'Invalid credentials. Please check your email address and password.',
      accountLockedTitle: 'Access temporarily locked',
      accountLockedDefault:
        'Too many failed attempts. Please wait before trying again.',
      retryIn: (seconds) =>
        `You can try again in ${seconds} second${seconds > 1 ? 's' : ''}.`,
      networkError:
        'Unable to reach the authentication server. Check your connection and try again.',
    },

    mfa: {
      title: 'Two-factor verification (MFA)',
      subtitle:
        'Enter the 6-digit code from your authenticator app.',
      groupLabel: '6-digit MFA verification code',
      digitLabel: (index) => `Digit ${index} of 6 of the verification code`,
      digitsRemaining: (remaining) =>
        remaining === 0
          ? 'All 6 digits entered. Ready to verify.'
          : `${remaining} digit${remaining > 1 ? 's' : ''} remaining.`,
      helper:
        'Keyboard navigation: use Left/Right arrows, Backspace, or paste all 6 digits.',
      submit: 'Verify code',
      submitting: 'Verifying code...',
      backToLogin: 'Back to sign in',
      invalidCode: 'The verification code is invalid or expired. Please try again.',
      incompleteCode: 'Please enter all 6 digits of the MFA code.',
    },

    forgot: {
      title: 'Forgot password',
      subtitle:
        'Enter your work email address to receive password reset instructions.',
      emailLabel: 'Work email address',
      emailPlaceholder: 'first.last@company.com',
      submit: 'Send reset link',
      submitting: 'Sending...',
      successTitle: 'Request received',
      successMessage:
        'If an account matches this email address, password reset instructions have been sent.',
      haveTokenLink: 'I already have a reset token',
      backToLogin: 'Back to sign in',
    },

    reset: {
      title: 'Reset password',
      subtitle: 'Choose a strong new password to protect your Iris account.',
      emailLabel: 'Work email address',
      tokenLabel: 'Reset token',
      tokenPlaceholder: 'Paste the reset token from your email',
      passwordLabel: 'New password',
      passwordPlaceholder: 'At least 12 characters recommended',
      confirmLabel: 'Confirm new password',
      confirmPlaceholder: 'Repeat your new password',
      passwordRule: 'At least 8 characters (letters, numbers and symbols recommended).',
      submit: 'Update password',
      submitting: 'Updating...',
      successTitle: 'Password updated',
      successMessage:
        'Your password has been successfully updated. You can now sign in.',
      goToLogin: 'Sign in now',
      backToLogin: 'Back to sign in',
    },

    authenticated: {
      title: 'Authenticated session',
      welcome: (name) => `Welcome, ${name}`,
      roleLabel: 'Role',
      scopeLabel: 'Active entity',
      mfaLabel: 'MFA protection',
      mfaActive: 'Enabled',
      mfaInactive: 'Disabled',
      logout: 'Sign out',
      loggingOut: 'Signing out...',
    },

    validation: {
      emailRequired: 'Email address is required.',
      emailInvalid: 'Please enter a valid email address.',
      passwordRequired: 'Password is required.',
      passwordTooShort: 'Password must be at least 8 characters long.',
      confirmRequired: 'Please confirm your new password.',
      confirmMismatch: 'Password confirmation does not match.',
      tokenRequired: 'Reset token is required.',
    },
  },
}

export function getAuthMessages(locale = 'fr') {
  return AUTH_MESSAGES[locale] || AUTH_MESSAGES.fr
}
