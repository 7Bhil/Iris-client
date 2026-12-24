import { JOURNAUX_PAR_DEFAUT } from '../donnees'
import { messages } from '../messages'

export default function PlanStep() {
  const p = messages.plan
  return (
    <div className="space-y-8">
      <section>
        <h3 className="text-sm font-semibold text-foreground">{p.planTitre}</h3>
        <p className="mt-1.5 max-w-prose text-sm text-muted-foreground">{p.planTexte}</p>
      </section>
      <section>
        <h3 className="text-sm font-semibold text-foreground">{p.journauxTitre}</h3>
        <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
          {JOURNAUX_PAR_DEFAUT.map((journal) => (
            <li key={journal.code} className="flex items-center gap-4 px-4 py-3">
              <span className="w-10 rounded-md bg-secondary px-2 py-1 text-center text-xs font-semibold text-secondary-foreground">
                {journal.code}
              </span>
              <span className="text-sm text-foreground">{journal.label}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
