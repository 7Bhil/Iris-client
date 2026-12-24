import { messages } from '../messages'
import {
  aucuneValidation,
  validerDevise,
  validerExercice,
  validerIdentite,
  validerPays,
} from '../validation'
import DeviseStep from './DeviseStep'
import EtapeAVenir from './EtapeAVenir'
import ExerciceStep from './ExerciceStep'
import IdentiteStep from './IdentiteStep'
import PaysStep from './PaysStep'

const e = messages.etapes

// Ordre des étapes = ordre de l’issue #23.
export const steps = [
  { id: 'identite', ...e.identite, component: IdentiteStep, validate: validerIdentite },
  { id: 'pays', ...e.pays, component: PaysStep, validate: validerPays },
  { id: 'referentiel', ...e.referentiel, component: EtapeAVenir, validate: aucuneValidation },
  { id: 'systeme', ...e.systeme, component: EtapeAVenir, validate: aucuneValidation },
  { id: 'devise', ...e.devise, component: DeviseStep, validate: validerDevise },
  { id: 'exercice', ...e.exercice, component: ExerciceStep, validate: validerExercice },
  { id: 'etablissement', ...e.etablissement, component: EtapeAVenir, validate: aucuneValidation },
  { id: 'plan', ...e.plan, component: EtapeAVenir, validate: aucuneValidation },
]
