import { messages } from '../messages'

export default function ReferentielStep() {
  const r = messages.referentiel
  return (
    <div className="rounded-xl border border-border bg-secondary/50 p-6">
      <p className="text-sm text-muted-foreground">{r.libelle}</p>
      <p className="mt-1 text-xl font-semibold text-foreground">{r.nom}</p>
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">{r.explication}</p>
    </div>
  )
}
