import ChoiceCards from '../components/ChoiceCards'
import { TextAreaField } from '../components/Fields'
import { messages } from '../messages'

export default function SystemeStep({ values, errors, onChange }) {
  const c = messages.champs
  return (
    <div className="space-y-6">
      <ChoiceCards
        id="systeme"
        name="systeme"
        legend={c.systeme.legend}
        options={messages.systemes}
        value={values.systeme}
        error={errors.systeme}
        onChange={(valeur) => onChange('systeme', valeur)}
      />
      <TextAreaField
        id="systemeJustification"
        name="systemeJustification"
        label={c.systemeJustification.label}
        hint={c.systemeJustification.aide}
        value={values.systemeJustification}
        error={errors.systemeJustification}
        onChange={(event) => onChange('systemeJustification', event.target.value)}
        required
      />
      <p className="rounded-lg bg-secondary px-4 py-3 text-sm text-secondary-foreground">
        {messages.versionReferentiel(messages.referentiel.nom)}
      </p>
    </div>
  )
}
