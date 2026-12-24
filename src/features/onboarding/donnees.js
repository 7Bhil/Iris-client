// Données de référence provisoires, en dur dans le front.
// À remplacer par l’API du référentiel (voir mocks/handlers/referentiel.js) quand elle existera.

export const DEVISES = {
  XOF: 'Franc CFA – BCEAO (XOF)',
  XAF: 'Franc CFA – BEAC (XAF)',
  KMF: 'Franc comorien (KMF)',
  GNF: 'Franc guinéen (GNF)',
  CDF: 'Franc congolais (CDF)',
}

// États membres de l’OHADA et devise habituelle de chacun.
export const PAYS = [
  { code: 'BJ', label: 'Bénin', devise: 'XOF' },
  { code: 'BF', label: 'Burkina Faso', devise: 'XOF' },
  { code: 'CM', label: 'Cameroun', devise: 'XAF' },
  { code: 'CF', label: 'Centrafrique', devise: 'XAF' },
  { code: 'KM', label: 'Comores', devise: 'KMF' },
  { code: 'CG', label: 'Congo', devise: 'XAF' },
  { code: 'CI', label: 'Côte d’Ivoire', devise: 'XOF' },
  { code: 'GA', label: 'Gabon', devise: 'XAF' },
  { code: 'GN', label: 'Guinée', devise: 'GNF' },
  { code: 'GW', label: 'Guinée-Bissau', devise: 'XOF' },
  { code: 'GQ', label: 'Guinée équatoriale', devise: 'XAF' },
  { code: 'ML', label: 'Mali', devise: 'XOF' },
  { code: 'NE', label: 'Niger', devise: 'XOF' },
  { code: 'CD', label: 'République démocratique du Congo', devise: 'CDF' },
  { code: 'SN', label: 'Sénégal', devise: 'XOF' },
  { code: 'TD', label: 'Tchad', devise: 'XAF' },
  { code: 'TG', label: 'Togo', devise: 'XOF' },
]

export const optionsPays = PAYS.map((p) => ({ value: p.code, label: p.label }))
export const optionsDevises = Object.entries(DEVISES).map(([value, label]) => ({ value, label }))
export const trouverPays = (code) => PAYS.find((p) => p.code === code)

// Journaux standards du cahier des charges (Module 3), créés avec l’entreprise.
export const JOURNAUX_PAR_DEFAUT = [
  { code: 'AC', label: 'Achats' },
  { code: 'VE', label: 'Ventes' },
  { code: 'BQ', label: 'Banque' },
  { code: 'CA', label: 'Caisse' },
  { code: 'OD', label: 'Opérations diverses' },
]
