import { SelectField } from '../components/Fields'
import { optionsPays, trouverPays } from '../donnees'
import { messages } from '../messages'

export default function PaysStep({ values, errors, onChange }) {
  const c = messages.champs.pays

  function changerPays(code) {
    const ancienne = trouverPays(values.pays)?.devise
    onChange('pays', code)
    // Si la devise n’avait pas été choisie à la main, on la laisse se re-suggérer pour le nouveau pays.
    if (!values.devise || values.devise === ancienne) onChange('devise', '')
  }

  return (
    <div className="max-w-md">
      <SelectField
        id="pays"
        name="pays"
        label={c.label}
        hint={c.aide}
        placeholder={c.placeholder}
        options={optionsPays}
        value={values.pays}
        error={errors.pays}
        onChange={(event) => changerPays(event.target.value)}
        required
        autoComplete="country"
      />
    </div>
  )
}
