import { TextField } from '../components/Fields'
import { dureeEntreDates } from '../dates'
import { messages } from '../messages'

function texteDuree({ mois, jours }) {
  const parties = []
  if (mois > 0) parties.push(messages.mois(mois))
  if (jours > 0) parties.push(messages.jours(jours))
  return parties.join(messages.et)
}

export default function ExerciceStep({ values, errors, onChange }) {
  const c = messages.champs
  const duree = dureeEntreDates(values.exerciceDebut, values.exerciceFin)

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="exerciceDebut"
          name="exerciceDebut"
          type="date"
          label={c.exerciceDebut.label}
          value={values.exerciceDebut}
          error={errors.exerciceDebut}
          onChange={(event) => onChange('exerciceDebut', event.target.value)}
          required
        />
        <TextField
          id="exerciceFin"
          name="exerciceFin"
          type="date"
          label={c.exerciceFin.label}
          value={values.exerciceFin}
          error={errors.exerciceFin}
          onChange={(event) => onChange('exerciceFin', event.target.value)}
          required
        />
      </div>
      {duree && (
        <p
          role="status"
          className="rounded-lg bg-secondary px-4 py-3 text-sm text-secondary-foreground"
        >
          {messages.dureeExercice(texteDuree(duree))}
        </p>
      )}
    </div>
  )
}
