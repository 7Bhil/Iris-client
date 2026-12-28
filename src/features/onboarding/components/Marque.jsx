// Marque Iris : pastille « Ir » + nom. Couleurs issues des variables du projet uniquement.
export default function Marque() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-lg font-extrabold tracking-tight text-primary-foreground"
      >
        Ir
      </span>
      <span className="text-xl font-bold tracking-tight text-foreground">Iris</span>
    </div>
  )
}
