import { useEffect, useRef } from 'react'
import { TextField } from '../components/Fields'
import { messages } from '../messages'

export default function EtablissementStep({ values, errors, onChange }) {
  const c = messages.champs
  const initialise = useRef(false)

  // À la première visite, le siège reprend le nom, l’adresse et le téléphone déjà saisis.
  useEffect(() => {
    if (initialise.current) return
    initialise.current = true
    if (!values.etabNom) onChange('etabNom', messages.siege)
    if (!values.etabAdresse && values.adresse) onChange('etabAdresse', values.adresse)
    if (!values.etabTelephone && values.telephone) onChange('etabTelephone', values.telephone)
  }, [values, onChange])

  const champ = (nom) => ({
    id: nom,
    name: nom,
    value: values[nom],
    error: errors[nom],
    onChange: (event) => onChange(nom, event.target.value),
  })

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField {...champ('etabNom')} label={c.etabNom.label} required />
      <TextField
        {...champ('etabCode')}
        label={c.etabCode.label}
        hint={c.etabCode.aide}
        required
        autoComplete="off"
        onChange={(event) => onChange('etabCode', event.target.value.toUpperCase())}
      />
      <TextField
        {...champ('etabAdresse')}
        label={c.etabAdresse.label}
        className="sm:col-span-2"
        autoComplete="off"
      />
      <TextField
        {...champ('etabTelephone')}
        label={c.etabTelephone.label}
        type="tel"
        autoComplete="off"
      />
    </div>
  )
}
