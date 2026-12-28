import { messages } from './messages'

// À confirmer avec spec.md : longueur de l’IFU au Bénin.
const LONGUEUR_IFU = 13

const estVide = (valeur) => !String(valeur ?? '').trim()
const chiffres = (valeur) => String(valeur ?? '').replace(/\D/g, '')

export function validerIdentite(valeurs) {
  const erreurs = {}
  const m = messages.erreurs

  if (estVide(valeurs.raisonSociale)) erreurs.raisonSociale = m.obligatoire
  if (!valeurs.formeJuridique) erreurs.formeJuridique = m.choix

  if (estVide(valeurs.ifu)) erreurs.ifu = m.obligatoire
  else if (chiffres(valeurs.ifu).length !== LONGUEUR_IFU || /[^\d\s]/.test(valeurs.ifu))
    erreurs.ifu = m.ifu

  if (estVide(valeurs.rccm)) erreurs.rccm = m.obligatoire
  if (estVide(valeurs.adresse)) erreurs.adresse = m.obligatoire

  if (estVide(valeurs.telephone)) erreurs.telephone = m.obligatoire
  else if (chiffres(valeurs.telephone).length < 8) erreurs.telephone = m.telephone

  if (estVide(valeurs.email)) erreurs.email = m.obligatoire
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeurs.email.trim()))
    erreurs.email = m.email

  return erreurs
}

export const aucuneValidation = () => ({})

export function validerPays(valeurs) {
  return valeurs.pays ? {} : { pays: messages.erreurs.choix }
}

export function validerDevise(valeurs) {
  return valeurs.devise ? {} : { devise: messages.erreurs.choix }
}

export function validerExercice(valeurs) {
  const erreurs = {}
  if (estVide(valeurs.exerciceDebut)) erreurs.exerciceDebut = messages.erreurs.obligatoire
  if (estVide(valeurs.exerciceFin)) erreurs.exerciceFin = messages.erreurs.obligatoire
  else if (valeurs.exerciceDebut && valeurs.exerciceFin <= valeurs.exerciceDebut)
    erreurs.exerciceFin = messages.erreurs.finAvantDebut
  return erreurs
}

export function validerSysteme(valeurs) {
  const erreurs = {}
  if (!['SN', 'SMT'].includes(valeurs.systeme)) erreurs.systeme = messages.erreurs.systeme
  if (estVide(valeurs.systemeJustification))
    erreurs.systemeJustification = messages.erreurs.obligatoire
  return erreurs
}

export function validerEtablissement(valeurs) {
  const erreurs = {}
  if (estVide(valeurs.etabNom)) erreurs.etabNom = messages.erreurs.obligatoire
  if (estVide(valeurs.etabCode)) erreurs.etabCode = messages.erreurs.obligatoire
  return erreurs
}
