import { SelectField, TextField } from '../components/Fields'
import { messages } from '../messages'

export default function IdentiteStep({ values, errors, onChange }) {
  const c = messages.champs
  const champ = (nom) => ({
    id: nom,
    name: nom,
    value: values[nom],
    error: errors[nom],
    onChange: (event) => onChange(nom, event.target.value),
  })

  return (
    <div className="space-y-10">
      <fieldset>
        <legend className="mb-4 text-sm font-semibold text-foreground">
          {messages.groupes.identification}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            {...champ('raisonSociale')}
            label={c.raisonSociale.label}
            hint={c.raisonSociale.aide}
            required
            autoComplete="organization"
            className="sm:col-span-2"
          />
          <TextField
            {...champ('nomCommercial')}
            label={c.nomCommercial.label}
            hint={c.nomCommercial.aide}
          />
          <SelectField
            {...champ('formeJuridique')}
            label={c.formeJuridique.label}
            placeholder={c.formeJuridique.placeholder}
            options={messages.formesJuridiques}
            required
          />
          <TextField
            {...champ('ifu')}
            label={c.ifu.label}
            hint={c.ifu.aide}
            required
            inputMode="numeric"
            autoComplete="off"
          />
          <TextField
            {...champ('rccm')}
            label={c.rccm.label}
            hint={c.rccm.aide}
            required
            autoComplete="off"
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-4 text-sm font-semibold text-foreground">
          {messages.groupes.coordonnees}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            {...champ('adresse')}
            label={c.adresse.label}
            required
            autoComplete="street-address"
            className="sm:col-span-2"
          />
          <TextField
            {...champ('telephone')}
            label={c.telephone.label}
            required
            type="tel"
            autoComplete="tel"
          />
          <TextField
            {...champ('email')}
            label={c.email.label}
            required
            type="email"
            autoComplete="email"
          />
        </div>
      </fieldset>
    </div>
  )
}
