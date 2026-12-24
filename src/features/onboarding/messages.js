// Tous les textes visibles du parcours sont ici (préparation à l’internationalisation).
export const messages = {
  titre: 'Créer une entreprise',
  introduction:
    'Quelques étapes pour préparer le dossier comptable SYSCOHADA d’une entreprise.',
  progression: 'Progression de la création',
  etapeSur: (n, total) => `Étape ${n} sur ${total}`,
  terminee: '(terminée)',
  precedent: 'Précédent',
  continuer: 'Continuer',
  terminer: 'Terminer',
  champFacultatif: '(facultatif)',

  brouillonAuto: 'Votre saisie est enregistrée à chaque étape.',
  brouillonEnregistre: (heure) => `Brouillon enregistré à ${heure}`,
  brouillonErreur:
    'Brouillon non enregistré. Votre saisie reste affichée sur cette page.',
  brouillonRepris:
    'Vous reprenez là où vous vous étiez arrêté : votre brouillon a été restauré.',

  chargement: 'Chargement de votre brouillon…',
  chargementErreurTitre: 'Impossible de charger votre brouillon',
  chargementErreurTexte:
    'Une erreur est survenue. Réessayez, ou repartez d’un dossier vierge (le brouillon existant sera supprimé).',
  reessayer: 'Réessayer',
  nouveauDossier: 'Repartir de zéro',
  etapeAVenir: 'Le contenu de cette étape sera ajouté prochainement.',

  etapes: {
    identite: {
      label: 'Identité',
      titre: 'Identité juridique et fiscale',
      description:
        'Les informations officielles de l’entreprise, telles qu’elles figurent sur ses documents légaux.',
    },
    pays: {
      label: 'Pays',
      titre: 'Pays d’activité',
      description: 'Le pays détermine les règles applicables à l’entreprise.',
    },
    referentiel: {
      label: 'Référentiel',
      titre: 'Référentiel comptable SYSCOHADA',
      description: 'La version du référentiel appliquée à ce dossier.',
    },
    systeme: {
      label: 'Système comptable',
      titre: 'Système Normal ou Minimal de Trésorerie',
      description: 'Le choix doit être justifié et sera conservé dans le dossier.',
    },
    devise: {
      label: 'Devise',
      titre: 'Devise de référence',
      description: 'La devise dans laquelle la comptabilité est tenue.',
    },
    exercice: {
      label: 'Exercice',
      titre: 'Premier exercice comptable',
      description: 'Les dates d’ouverture et de clôture du premier exercice.',
    },
    etablissement: {
      label: 'Établissement',
      titre: 'Établissement',
      description: 'Le siège de l’entreprise. D’autres établissements pourront être ajoutés ensuite.',
    },
    plan: {
      label: 'Plan et journaux',
      titre: 'Plan de comptes et journaux',
      description: 'Le plan de comptes et les journaux chargés à la création.',
    },
  },

  groupes: {
    identification: 'Identification',
    coordonnees: 'Coordonnées',
  },

  champs: {
    raisonSociale: {
      label: 'Raison sociale',
      aide: 'Le nom exact figurant sur les statuts.',
    },
    nomCommercial: {
      label: 'Nom commercial',
      aide: 'À renseigner s’il diffère de la raison sociale.',
    },
    formeJuridique: {
      label: 'Forme juridique',
      placeholder: 'Choisir une forme juridique',
    },
    ifu: {
      label: 'Identifiant fiscal unique (IFU)',
      aide: '13 chiffres.',
    },
    rccm: {
      label: 'Numéro RCCM',
      aide: 'Registre du commerce et du crédit mobilier.',
    },
    adresse: { label: 'Adresse' },
    telephone: { label: 'Téléphone' },
    email: { label: 'Adresse e-mail' },
    pays: {
      label: 'Pays',
      placeholder: 'Choisir un pays',
      aide: 'Les 17 États membres de l’OHADA.',
    },
    devise: {
      label: 'Devise de référence',
      placeholder: 'Choisir une devise',
    },
    exerciceDebut: { label: 'Date d’ouverture' },
    exerciceFin: { label: 'Date de clôture' },
    systeme: { legend: 'Système comptable' },
    systemeJustification: {
      label: 'Justification du choix',
      aide: 'Précisez l’activité et le chiffre d’affaires qui motivent ce choix.',
    },
    etabNom: { label: 'Nom de l’établissement' },
    etabCode: { label: 'Code', aide: 'Un code court pour l’identifier, par exemple COT.' },
    etabAdresse: { label: 'Adresse' },
    etabTelephone: { label: 'Téléphone' },
  },

  referentiel: {
    libelle: 'Référentiel appliqué',
    nom: 'SYSCOHADA révisé 2017',
    explication:
      'Il définit le plan de comptes et les règles de présentation des états financiers de ce dossier. Rien à renseigner ici : vous pouvez continuer.',
  },
  versionReferentiel: (nom) => `Référentiel appliqué : ${nom}.`,
  systemes: [
    {
      value: 'SN',
      titre: 'Système normal (SN)',
      description:
        'Comptabilité complète avec états financiers annuels. C’est le système de référence pour la plupart des entreprises.',
    },
    {
      value: 'SMT',
      titre: 'Système minimal de trésorerie (SMT)',
      description:
        'Comptabilité de trésorerie simplifiée, réservée aux très petites entités selon des seuils de chiffre d’affaires.',
    },
  ],
  siege: 'Siège social',
  plan: {
    journauxTitre: 'Journaux créés automatiquement',
    planTitre: 'Plan de comptes',
    planTexte:
      'Le plan de comptes SYSCOHADA est chargé automatiquement à la création de l’entreprise. Vous pourrez ensuite l’adapter.',
  },

  deviseHabituelle: (pays, devise) => `Devise habituelle pour ${pays} : ${devise}.`,
  deviseSansPays: 'Choisissez d’abord un pays pour obtenir une suggestion.',
  dureeExercice: (texte) => `Durée de l’exercice : ${texte}.`,
  mois: (n) => `${n} mois`,
  jours: (n) => (n === 1 ? '1 jour' : `${n} jours`),
  et: ' et ',

  formesJuridiques: [
    { value: 'entreprise-individuelle', label: 'Entreprise individuelle' },
    { value: 'sarl', label: 'SARL' },
    { value: 'sa', label: 'SA' },
    { value: 'sas', label: 'SAS' },
    { value: 'snc', label: 'SNC' },
    { value: 'cooperative', label: 'Société coopérative' },
    { value: 'association', label: 'Association' },
    { value: 'gie', label: 'GIE' },
    { value: 'autre', label: 'Autre' },
  ],

  erreurs: {
    obligatoire: 'Renseignez ce champ.',
    choix: 'Choisissez une option.',
    ifu: 'L’IFU doit contenir 13 chiffres.',
    telephone: 'Saisissez un numéro de téléphone valide (8 chiffres au minimum).',
    email: 'Saisissez une adresse e-mail valide, par exemple nom@entreprise.com.',
    systeme: 'Choisissez un système comptable.',
    finAvantDebut: 'La date de clôture doit être postérieure à la date d’ouverture.',
  },
}
