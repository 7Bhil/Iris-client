import { useEffect } from 'react'
import { SelectField } from '../components/Fields'
import { DEVISES, optionsDevises, trouverPays } from '../donnees'
import { messages } from '../messages'

export default function DeviseStep({ values, errors, onChange }) {
  const c = messages.champs.devise
  const pays = trouverPays(values.pays)
  const suggeree = pays?.devise

  // Pré-remplit avec la devise habituelle du pays tant que rien n’est choisi.
  useEffect(() => {
    if (suggeree && !values.devise) onChange('devise', suggeree)
  }, [suggeree, values.devise, onChange])

  return (
    <div className="max-w-md">
      <SelectField
        id="devise"
        name="devise"
        label={c.label}
        hint={pays ? messages.deviseHabituelle(pays.label, DEVISES[suggeree]) : messages.deviseSansPays}
        placeholder={c.placeholder}
        options={optionsDevises}
        value={values.devise}
        error={errors.devise}
        onChange={(event) => onChange('devise', event.target.value)}
        required
      />
    </div>
  )
}
