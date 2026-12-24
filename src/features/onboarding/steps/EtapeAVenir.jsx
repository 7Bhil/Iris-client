import { messages } from '../messages'

// Espace réservé : remplacé étape par étape par le vrai formulaire.
export default function EtapeAVenir() {
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
      {messages.etapeAVenir}
    </div>
  )
}
