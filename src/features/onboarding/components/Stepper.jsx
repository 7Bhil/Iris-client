import { messages } from '../messages'

function Coche() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  )
}

const marqueurs = {
  fait: 'bg-primary text-primary-foreground',
  courante: 'border-2 border-primary bg-background text-primary ring-4 ring-primary/15',
  avenir: 'border border-border bg-background text-muted-foreground',
}

export default function Stepper({ steps, currentIndex, onSelect }) {
  const total = steps.length
  const courante = steps[currentIndex]

  return (
    <>
      {/* Mobile : titre de l’étape et barre de progression */}
      <div className="lg:hidden">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-medium text-foreground">{courante.label}</p>
          <p className="text-sm text-muted-foreground">
            {messages.etapeSur(currentIndex + 1, total)}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label={messages.progression}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={currentIndex + 1}
          aria-valuetext={messages.etapeSur(currentIndex + 1, total)}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Bureau : liste verticale reliée par un trait qui se remplit */}
      <nav aria-label={messages.progression} className="hidden lg:block">
        <ol>
          {steps.map((step, i) => {
            const etat = i < currentIndex ? 'fait' : i === currentIndex ? 'courante' : 'avenir'
            const derniere = i === total - 1
            return (
              <li key={step.id} className="relative pb-7 last:pb-0">
                {!derniere && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-[15px] top-8 w-0.5 transition-colors duration-300 motion-reduce:transition-none ${
                      etat === 'fait' ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                )}
                <button
                  type="button"
                  disabled={etat !== 'fait'}
                  aria-current={etat === 'courante' ? 'step' : undefined}
                  onClick={() => onSelect(i)}
                  className="flex w-full items-start gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300 motion-reduce:transition-none ${marqueurs[etat]}`}
                  >
                    {etat === 'fait' ? <Coche /> : i + 1}
                  </span>
                  <span
                    className={`pt-1 text-sm ${
                      etat === 'avenir'
                        ? 'text-muted-foreground'
                        : 'font-medium text-foreground'
                    }`}
                  >
                    {step.label}
                    {etat === 'fait' && <span className="sr-only"> {messages.terminee}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
