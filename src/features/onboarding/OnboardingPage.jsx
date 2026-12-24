import { useCallback, useEffect, useRef, useState } from 'react'
import Stepper from './components/Stepper'
import StepLayout from './components/StepLayout'
import { clearDraft, loadDraft, saveDraft } from './draftStorage'
import { initialValues } from './initialValues'
import { messages } from './messages'
import { steps } from './steps'

function Chargement() {
  return (
    <div role="status" aria-busy="true" className="space-y-6">
      <span className="sr-only">{messages.chargement}</span>
      <div className="space-y-3">
        <div className="h-6 w-2/3 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
        <div className="h-4 w-full max-w-md animate-pulse rounded bg-secondary motion-reduce:animate-none" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-11 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  )
}

function ErreurChargement({ onRetry, onReset }) {
  return (
    <div role="alert">
      <h2 className="text-xl font-semibold tracking-tight">{messages.chargementErreurTitre}</h2>
      <p className="mt-2 max-w-prose text-sm text-muted-foreground">
        {messages.chargementErreurTexte}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {messages.reessayer}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-11 items-center rounded-lg border border-input bg-background px-6 text-sm font-medium hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {messages.nouveauDossier}
        </button>
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [index, setIndex] = useState(0)
  const [savedAt, setSavedAt] = useState(null)
  const [saveError, setSaveError] = useState(false)
  const [resumed, setResumed] = useState(false)
  const [tentatives, setTentatives] = useState(0)
  const formRef = useRef(null)

  const charger = useCallback(async () => {
    setStatus('loading')
    try {
      const brouillon = await loadDraft()
      if (brouillon) {
        const etape = Math.min(Math.max(Number(brouillon.step) || 0, 0), steps.length - 1)
        setValues({ ...initialValues, ...brouillon.values })
        setIndex(etape)
        setSavedAt(brouillon.savedAt)
        setResumed(true)
      }
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    charger()
  }, [charger])

  // Après un envoi invalide, le focus va au premier champ en erreur.
  useEffect(() => {
    if (tentatives > 0) formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [tentatives])

  async function enregistrer(valeurs, etape) {
    try {
      setSavedAt(await saveDraft({ values: valeurs, step: etape }))
      setSaveError(false)
    } catch {
      // Un échec de sauvegarde ne bloque jamais la navigation et ne vide aucun champ.
      setSaveError(true)
    }
  }

  function modifier(nom, valeur) {
    setValues((precedentes) => ({ ...precedentes, [nom]: valeur }))
    setErrors((precedentes) => {
      if (!precedentes[nom]) return precedentes
      const reste = { ...precedentes }
      delete reste[nom]
      return reste
    })
  }

  async function continuer() {
    const trouvees = steps[index].validate(values)
    if (Object.keys(trouvees).length > 0) {
      setErrors(trouvees)
      setTentatives((n) => n + 1)
      return
    }
    setErrors({})
    setResumed(false)
    const suivante = Math.min(index + 1, steps.length - 1)
    setIndex(suivante)
    await enregistrer(values, suivante)
  }

  async function reculer(cible = index - 1) {
    if (cible < 0 || cible >= index) return
    setErrors({})
    setResumed(false)
    setIndex(cible)
    await enregistrer(values, cible)
  }

  async function repartir() {
    await clearDraft()
    setValues(initialValues)
    setErrors({})
    setIndex(0)
    setSavedAt(null)
    setResumed(false)
    setStatus('ready')
  }

  const etape = steps[index]
  const EtapeCourante = etape.component

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14 lg:py-14">
        <aside className="lg:sticky lg:top-14 lg:self-start">
          <p className="text-lg font-semibold tracking-tight text-primary">Iris</p>
          <h1 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl lg:mt-6">{messages.titre}</h1>
          <p className="mt-2 hidden max-w-xs text-sm text-muted-foreground lg:block">{messages.introduction}</p>
          <div className="mt-5 lg:mt-8">
            <Stepper steps={steps} currentIndex={index} onSelect={reculer} />
          </div>
        </aside>

        <main className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-8 lg:p-10">
          {status === 'loading' && <Chargement />}
          {status === 'error' && <ErreurChargement onRetry={charger} onReset={repartir} />}
          {status === 'ready' && (
            <StepLayout
              step={etape}
              index={index}
              total={steps.length}
              onBack={() => reculer()}
              onSubmit={continuer}
              savedAt={savedAt}
              saveError={saveError}
              notice={resumed ? messages.brouillonRepris : null}
              formRef={formRef}
            >
              <EtapeCourante values={values} errors={errors} onChange={modifier} />
            </StepLayout>
          )}
        </main>
      </div>
    </div>
  )
}
