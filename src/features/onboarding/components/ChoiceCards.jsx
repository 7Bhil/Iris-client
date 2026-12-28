// Choix unique présenté en grandes cartes. Vrais boutons radio dessous : clavier et lecteurs d’écran fonctionnent.
export default function ChoiceCards({ id, name, legend, options, value, onChange, error }) {
  return (
    <fieldset aria-describedby={error ? `${id}-erreur` : undefined}>
      <legend className="mb-3 text-sm font-semibold text-foreground">
        {legend}
        <span className="text-destructive" aria-hidden="true">
          {' '}*
        </span>
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((option, i) => {
          const choisi = value === option.value
          return (
            <label
              key={option.value}
              className={`flex cursor-pointer gap-3 rounded-xl border p-5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background ${
                choisi ? 'border-primary bg-primary/5' : 'border-input hover:bg-secondary'
              }`}
            >
              <input
                id={i === 0 ? id : undefined}
                type="radio"
                name={name}
                value={option.value}
                checked={choisi}
                onChange={() => onChange(option.value)}
                aria-invalid={error ? true : undefined}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  choisi ? 'border-primary' : 'border-input'
                }`}
              >
                {choisi && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
              </span>
              <span className="min-w-0">
                <span className="block text-base font-semibold text-foreground">{option.titre}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{option.description}</span>
              </span>
            </label>
          )
        })}
      </div>
      {error && (
        <p id={`${id}-erreur`} className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  )
}
