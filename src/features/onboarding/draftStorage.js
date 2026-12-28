// Stockage du brouillon. Pour l’instant dans le navigateur ; les fonctions sont
// asynchrones pour pouvoir être remplacées par des appels API (MSW puis Laravel)
// sans toucher aux écrans.
// Attention : le brouillon contient des données sensibles (IFU, adresse).
// Ne jamais les écrire dans les logs.
const CLE = 'iris:onboarding:brouillon'
const LATENCE_MS = 150

const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function loadDraft() {
  await attendre(LATENCE_MS)
  const brut = window.localStorage.getItem(CLE)
  return brut ? JSON.parse(brut) : null
}

export async function saveDraft({ values, step }) {
  await attendre(LATENCE_MS)
  const savedAt = new Date().toISOString()
  window.localStorage.setItem(CLE, JSON.stringify({ values, step, savedAt }))
  return savedAt
}

export async function clearDraft() {
  window.localStorage.removeItem(CLE)
}
