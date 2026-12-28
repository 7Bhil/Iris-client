import { useEffect, useRef } from 'react'
import { messages } from '../messages'

function EtatBrouillon({ savedAt, erreur }) {
  let contenu
  if (erreur) {
    contenu = <span className="text-destructive">{messages.brouillonErreur}</span>
  } else if (!savedAt) {
    contenu = messages.brouillonAuto
  } else {
    const heure = new Date(savedAt).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    })
    contenu = (
      <>
        <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
        {messages.brouillonEnregistre(heure)}
      </>
    )
  }
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground">
      {contenu}
    </div>
  )
}

const bouton =
  'inline-flex h-11 min-w-0 flex-1 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-6'

export default function StepLayout({
  step,
  index,
  total,
  onBack,
  onSubmit,
  savedAt,
  saveError,
  notice,
  formRef,
  children,
}) {
  const titreRef = useRef(null)
  const precedente = useRef(step.id)

  // Quand l’étape change, le focus revient au titre : les lecteurs d’écran annoncent la nouvelle étape.
  useEffect(() => {
    if (precedente.current !== step.id) {
      titreRef.current?.focus()
      precedente.current = step.id
    }
  }, [step.id])

  const derniere = index === total - 1

  return (
    <form
      ref={formRef}
      noValidate
      aria-labelledby="titre-etape"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <header>
        <h2
          id="titre-etape"
          ref={titreRef}
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight text-foreground outline-none"
        >
          {step.titre}
        </h2>
        <p className="mt-1.5 max-w-prose text-sm text-muted-foreground">{step.description}</p>
      </header>

      {notice && (
        <p className="mt-6 rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-secondary-foreground">
          {notice}
        </p>
      )}

      <div className="mt-8">{children}</div>

      <footer className="mt-10 flex flex-col-reverse gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <EtatBrouillon savedAt={savedAt} erreur={saveError} />
        <div className="flex w-full min-w-0 gap-3 sm:w-auto">
          <button
            type="button"
            onClick={onBack}
            disabled={index === 0}
            className={`${bouton} border border-input bg-background text-foreground hover:bg-secondary`}
          >
            {messages.precedent}
          </button>
          <button
            type="submit"
            className={`${bouton} bg-primary text-primary-foreground hover:bg-primary/90`}
          >
            {derniere ? messages.terminer : messages.continuer}
          </button>
        </div>
      </footer>
    </form>
  )
}
