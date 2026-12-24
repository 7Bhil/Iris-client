import { messages } from '../messages'
import {
  aucuneValidation,
  validerDevise,
  validerEtablissement,
  validerExercice,
  validerIdentite,
  validerPays,
  validerSysteme,
} from '../validation'
import DeviseStep from './DeviseStep'
import EtablissementStep from './EtablissementStep'
import ExerciceStep from './ExerciceStep'
import IdentiteStep from './IdentiteStep'
import PaysStep from './PaysStep'
import PlanStep from './PlanStep'
import ReferentielStep from './ReferentielStep'
import SystemeStep from './SystemeStep'

const e = messages.etapes

// Ordre des étapes = ordre de l’issue #23.
export const steps = [
  { id: 'identite', ...e.identite, component: IdentiteStep, validate: validerIdentite },
  { id: 'pays', ...e.pays, component: PaysStep, validate: validerPays },
  { id: 'referentiel', ...e.referentiel, component: ReferentielStep, validate: aucuneValidation },
  { id: 'systeme', ...e.systeme, component: SystemeStep, validate: validerSysteme },
  { id: 'devise', ...e.devise, component: DeviseStep, validate: validerDevise },
  { id: 'exercice', ...e.exercice, component: ExerciceStep, validate: validerExercice },
  { id: 'etablissement', ...e.etablissement, component: EtablissementStep, validate: validerEtablissement },
  { id: 'plan', ...e.plan, component: PlanStep, validate: aucuneValidation },
]
