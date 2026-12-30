
import {
  Wallet,
  ChartNoAxesCombined,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ArrowRight,
  MoreHorizontal,
  CalendarDays,
  ReceiptText,
  CreditCard,
  Landmark,
} from 'lucide-react'

const transactions = [
  {
    reference: 'VE-2026-001',
    description: 'Vente de marchandises',
    date: '28 Déc. 2026',
    category: 'Recette',
    amount: '+ 450 000 FCFA',
    type: 'income',
    status: 'Validée',
  },
  {
    reference: 'AC-2026-014',
    description: 'Achat de fournitures',
    date: '27 Déc. 2026',
    category: 'Dépense',
    amount: '- 125 000 FCFA',
    type: 'expense',
    status: 'Validée',
  },
  {
    reference: 'VE-2026-002',
    description: 'Prestation de services',
    date: '26 Déc. 2026',
    category: 'Recette',
    amount: '+ 280 000 FCFA',
    type: 'income',
    status: 'En attente',
  },
  {
    reference: 'CH-2026-008',
    description: 'Facture d’électricité',
    date: '24 Déc. 2026',
    category: 'Dépense',
    amount: '- 65 000 FCFA',
    type: 'expense',
    status: 'Validée',
  },
]

const chartData = [
  { month: 'Juil.', income: 55, expense: 35 },
  { month: 'Août', income: 75, expense: 45 },
  { month: 'Sept.', income: 62, expense: 38 },
  { month: 'Oct.', income: 88, expense: 52 },
  { month: 'Nov.', income: 70, expense: 42 },
  { month: 'Déc.', income: 95, expense: 55 },
]

function StatCard({
  title,
  amount,
  evolution,
  description,
  icon: Icon,
  positive,
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon size={21} />
        </div>

        <span
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            positive
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
              : 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400'
          }`}
        >
          {positive ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}
          {evolution}
        </span>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">{title}</p>

      <h3 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        {amount}
      </h3>

      <p className="mt-2 text-xs text-muted-foreground">{description}</p>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1500px] space-y-7 p-4 text-foreground sm:p-8">

      {/* BIENVENUE */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#a48750]">
            Lundi 28 décembre 2026
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Bonjour, bienvenue sur IRIS !
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Voici un aperçu de la situation financière de votre entreprise.
          </p>
        </div>

        <button
          type="button"
          className="flex items-center justify-center gap-2 self-start rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-90"
        >
          <Plus size={18} className="text-[#c7a667]" />
          Nouvelle écriture
        </button>
      </section>

      {/* DONNÉES DE DÉMONSTRATION */}
      <div className="flex items-center gap-2 rounded-xl border border-[#c7a667]/20 bg-[#c7a667]/5 px-4 py-3 text-xs text-[#a48750]">
        <CalendarDays size={16} />
        Données fictives de démonstration — exercice comptable 2026.
      </div>

      {/* INDICATEURS */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Solde de trésorerie"
          amount="8 450 000 F"
          evolution="8,2 %"
          description="Par rapport au mois précédent"
          icon={Wallet}
          positive
        />

        <StatCard
          title="Total des recettes"
          amount="12 800 000 F"
          evolution="12,5 %"
          description="Recettes de l'exercice"
          icon={ArrowUpRight}
          positive
        />

        <StatCard
          title="Total des dépenses"
          amount="4 350 000 F"
          evolution="3,8 %"
          description="Dépenses de l'exercice"
          icon={ArrowDownRight}
          positive={false}
        />

        <StatCard
          title="Résultat provisoire"
          amount="8 450 000 F"
          evolution="15,3 %"
          description="Recettes moins dépenses"
          icon={ChartNoAxesCombined}
          positive
        />
      </section>

      {/* GRAPHIQUE ET RÉSUMÉ */}
      <section className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">

        {/* GRAPHIQUE */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-foreground">
                Évolution financière
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Comparaison des recettes et dépenses
              </p>
            </div>

            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground transition hover:bg-muted"
            >
              Cette année
              <ChevronDown size={14} />
            </button>
          </div>

          <div className="mt-7 flex items-center gap-5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10202d] dark:bg-[#c7a667]" />
              Recettes
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full bg-[#c7a667]" />
              Dépenses
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-3 border-b border-border pb-2">
            {chartData.map((item) => (
              <div
                key={item.month}
                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
              >
                <div className="flex h-full w-full items-end justify-center gap-1 sm:gap-2">
                  <div
                    title={`Recettes : ${item.income}%`}
                    style={{ height: `${item.income}%` }}
                    className="w-3 rounded-t-md bg-[#10202d] transition hover:opacity-75 dark:bg-[#c7a667] sm:w-5"
                  />

                  <div
                    title={`Dépenses : ${item.expense}%`}
                    style={{ height: `${item.expense}%` }}
                    className="w-3 rounded-t-md bg-[#c7a667] transition hover:opacity-75 sm:w-5"
                  />
                </div>

                <span className="text-[10px] text-muted-foreground sm:text-xs">
                  {item.month}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[10px] text-muted-foreground">
            Représentation illustrative — données de démonstration.
          </p>
        </div>

        {/* RÉSUMÉ */}
        <div className="rounded-2xl bg-[#10202d] p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/50">
                Situation financière
              </p>

              <h3 className="mt-1 text-lg font-bold">
                Votre activité
              </h3>
            </div>

            <div className="rounded-xl bg-[#c7a667]/15 p-3 text-[#c7a667]">
              <Landmark size={22} />
            </div>
          </div>

          <div className="mt-8">
            <p className="text-xs text-white/50">
              Résultat de l'exercice
            </p>

            <p className="mt-2 text-3xl font-bold tracking-tight text-[#c7a667]">
              +8 450 000
            </p>

            <p className="mt-1 text-xs text-white/40">FCFA</p>
          </div>

          <div className="mt-8 space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-white/65">Recettes</span>
                <span>12,8 M FCFA</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-full rounded-full bg-[#c7a667]" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-white/65">Dépenses</span>
                <span>4,35 M FCFA</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[34%] rounded-full bg-white/60" />
              </div>
            </div>
          </div>

          <button
            type="button"
            className="mt-8 flex w-full items-center justify-between rounded-xl border border-white/15 px-4 py-3 text-xs font-semibold transition hover:bg-white/5"
          >
            Consulter les rapports
            <ArrowRight size={16} className="text-[#c7a667]" />
          </button>
        </div>
      </section>

      {/* DERNIÈRES OPÉRATIONS */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <div>
            <h3 className="font-bold text-foreground">
              Dernières opérations
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
              Les mouvements comptables récents
            </p>
          </div>

          <button
            type="button"
            className="flex items-center gap-2 text-xs font-semibold text-[#a48750] transition hover:text-foreground"
          >
            Voir toutes les opérations
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-y border-border bg-muted text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="px-6 py-4 font-semibold">Référence</th>
                <th className="px-6 py-4 font-semibold">Description</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Catégorie</th>
                <th className="px-6 py-4 font-semibold">Montant</th>
                <th className="px-6 py-4 font-semibold">Statut</th>
                <th className="px-4 py-4" />
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <tr
                  key={transaction.reference}
                  className="border-b border-border transition hover:bg-muted/70"
                >
                  <td className="px-6 py-4 text-xs font-semibold text-foreground">
                    {transaction.reference}
                  </td>

                  <td className="px-6 py-4 text-xs font-medium text-foreground">
                    {transaction.description}
                  </td>

                  <td className="px-6 py-4 text-xs text-muted-foreground">
                    {transaction.date}
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-lg bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">
                      {transaction.category}
                    </span>
                  </td>

                  <td
                    className={`px-6 py-4 text-xs font-bold ${
                      transaction.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-500 dark:text-red-400'
                    }`}
                  >
                    {transaction.amount}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        transaction.status === 'Validée'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <button
                      type="button"
                      aria-label={`Options pour ${transaction.reference}`}
                      className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                      <MoreHorizontal size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ACTIONS RAPIDES */}
      <section className="pb-5">
        <h3 className="mb-4 font-bold text-foreground">
          Accès rapides
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            {
              title: 'Nouvelle écriture',
              description: 'Enregistrer une opération comptable',
              icon: ReceiptText,
            },
            {
              title: 'Trésorerie',
              description: 'Consulter les mouvements financiers',
              icon: CreditCard,
            },
            {
              title: 'Rapports financiers',
              description: 'Consulter les états comptables',
              icon: ChartNoAxesCombined,
            },
          ].map((action) => {
            const Icon = action.icon

            return (
              <button
                key={action.title}
                type="button"
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#c7a667]/40 hover:shadow-md"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c7a667]/10 text-[#a48750]">
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    {action.title}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {action.description}
                  </p>
                </div>

                <ArrowRight size={17} className="shrink-0 text-muted-foreground" />
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
