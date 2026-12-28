// Durée entre deux dates au format AAAA-MM-JJ, bornes incluses.
// Ex. 2027-01-01 → 2027-12-31 = 12 mois, 0 jour. Calcul en UTC pour éviter les décalages d’heure d’été.
function enUtc(iso) {
  const [a, m, j] = iso.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, j))
}

export function dureeEntreDates(debut, fin) {
  if (!debut || !fin || fin <= debut) return null
  const d1 = enUtc(debut)
  const d2 = enUtc(fin)
  d2.setUTCDate(d2.getUTCDate() + 1) // la date de clôture est incluse

  let mois = (d2.getUTCFullYear() - d1.getUTCFullYear()) * 12 + (d2.getUTCMonth() - d1.getUTCMonth())
  if (d2.getUTCDate() < d1.getUTCDate()) mois -= 1

  const repere = new Date(d1)
  repere.setUTCMonth(repere.getUTCMonth() + mois)
  const jours = Math.round((d2 - repere) / 86400000)
  return { mois, jours }
}
