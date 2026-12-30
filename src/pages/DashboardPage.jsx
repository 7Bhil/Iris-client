
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Users,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ArrowRight,
  MoreHorizontal,
  CalendarDays,
  Download,
  ReceiptText,
  CreditCard,
  Landmark,
  Menu,
} from 'lucide-react'
import LogoutButton from '../components/LogoutButton.jsx'

const navigation = [
  { label: 'Tableau de bord', icon: LayoutDashboard, active: true },
  { label: 'Comptabilité', icon: BookOpen },
  { label: 'Écritures comptables', icon: FileText },
  { label: 'Clients & Fournisseurs', icon: Users },
  { label: 'Trésorerie', icon: Wallet },
  { label: 'Rapports financiers', icon: ChartNoAxesCombined },
]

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
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#10202d]/5 text-[#10202d]">
          <Icon size={21} />
        </div>

        <span
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            positive
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-600'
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

      <p className="mt-5 text-sm text-gray-500">{title}</p>

      <h3 className="mt-1 text-xl font-bold tracking-tight text-[#10202d] sm:text-2xl">
        {amount}
      </h3>

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-[#f7f7f7] text-[#10202d]">

      {/* MENU LATÉRAL */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#10202d] text-white lg:flex">

        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c7a667]/40 bg-[#c7a667]/10">
            <span className="text-xl font-bold text-[#c7a667]">I</span>
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-[0.15em]">IRIS</h1>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/40">
              Gestion comptable
            </p>
          </div>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
            Menu principal
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <a
                  key={item.label}
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    item.active
                      ? 'bg-[#c7a667] font-semibold text-[#10202d] shadow-lg shadow-black/10'
                      : 'text-white/65 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </a>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#c7a667]/15 text-[#c7a667]">
              <ShieldCheckIcon />
            </div>
            <p className="text-sm font-semibold">Espace sécurisé</p>
            <p className="mt-1 text-xs leading-5 text-white/45">
              Vos données comptables sont protégées.
            </p>
          </div>

          <button className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/60 transition hover:bg-white/5 hover:text-white">
            <Settings size={19} />
            Paramètres
          </button>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <main className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur sm:px-8">

          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-[#10202d] hover:bg-gray-100 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-[#10202d]">
                Tableau de bord
              </h2>
              <p className="hidden text-xs text-gray-400 sm:block">
                Vue générale de votre activité
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">

            <div className="hidden items-center gap-2 rounded-xl border border-gray-200 bg-[#f7f7f7] px-3 py-2.5 md:flex">
              <Search size={17} className="text-gray-400" />
              <input
                type="search"
                placeholder="Rechercher..."
                className="w-36 bg-transparent text-xs outline-none placeholder:text-gray-400"
              />
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-gray-400">
                Ctrl K
              </span>
            </div>

            <button
              aria-label="Notifications"
              className="relative rounded-xl p-2.5 text-gray-500 transition hover:bg-gray-100 hover:text-[#10202d]"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-[#c7a667]" />
            </button>

            <div className="hidden h-8 w-px bg-gray-200 sm:block" />


            <div className="flex items-center gap-3">
            {/* Profil utilisateur */}
            <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#10202d] text-sm font-bold text-[#c7a667]">
                AC
                </div>

                <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-[#10202d]">
                    Administrateur
                </p>
                <p className="mt-0.5 text-[10px] text-gray-400">
                    Espace entreprise
                </p>
                </div>
            </div>

            {/* Bouton de déconnexion */}
            <LogoutButton />
            </div>

          </div>
        </header>

        {/* CONTENU */}
        <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-8">

          {/* BIENVENUE */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-[#a48750]">
                Lundi 28 décembre 2026
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#10202d] sm:text-3xl">
                Bonjour, bienvenue sur IRIS !
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Voici un aperçu de la situation financière de votre entreprise.
              </p>
            </div>

            <button className="flex items-center justify-center gap-2 self-start rounded-xl bg-[#10202d] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#10202d]/10 transition hover:bg-[#1a3548]">
              <Plus size={18} className="text-[#c7a667]" />
              Nouvelle écriture
            </button>
          </section>

          {/* DONNÉES DE DÉMONSTRATION */}
          <div className="flex items-center gap-2 rounded-xl border border-[#c7a667]/20 bg-[#c7a667]/5 px-4 py-3 text-xs text-[#8b713f]">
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
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[#10202d]">
                    Évolution financière
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Comparaison des recettes et dépenses
                  </p>
                </div>

                <button className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500">
                  Cette année
                  <ChevronDown size={14} />
                </button>
              </div>

              <div className="mt-7 flex items-center gap-5">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10202d]" />
                  Recettes
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#c7a667]" />
                  Dépenses
                </div>
              </div>

              <div className="mt-6 flex h-52 items-end justify-between gap-3 border-b border-gray-100 pb-2">
                {chartData.map((item) => (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <div className="flex h-full w-full items-end justify-center gap-1 sm:gap-2">
                      <div
                        title={`Recettes : ${item.income}%`}
                        style={{ height: `${item.income}%` }}
                        className="w-3 rounded-t-md bg-[#10202d] transition hover:opacity-75 sm:w-5"
                      />
                      <div
                        title={`Dépenses : ${item.expense}%`}
                        style={{ height: `${item.expense}%` }}
                        className="w-3 rounded-t-md bg-[#c7a667] transition hover:opacity-75 sm:w-5"
                      />
                    </div>

                    <span className="text-[10px] text-gray-400 sm:text-xs">
                      {item.month}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-[10px] text-gray-400">
                Représentation illustrative — données de démonstration.
              </p>
            </div>

            {/* RÉSUMÉ */}
            <div className="rounded-2xl bg-[#10202d] p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/50">Situation financière</p>
                  <h3 className="mt-1 text-lg font-bold">Votre activité</h3>
                </div>

                <div className="rounded-xl bg-[#c7a667]/15 p-3 text-[#c7a667]">
                  <Landmark size={22} />
                </div>
              </div>

              <div className="mt-8">
                <p className="text-xs text-white/50">Résultat de l'exercice</p>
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

              <button className="mt-8 flex w-full items-center justify-between rounded-xl border border-white/15 px-4 py-3 text-xs font-semibold transition hover:bg-white/5">
                Consulter les rapports
                <ArrowRight size={16} className="text-[#c7a667]" />
              </button>
            </div>
          </section>

          {/* DERNIÈRES OPÉRATIONS */}
          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
              <div>
                <h3 className="font-bold text-[#10202d]">
                  Dernières opérations
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Les mouvements comptables récents
                </p>
              </div>

              <button className="flex items-center gap-2 text-xs font-semibold text-[#a48750] hover:text-[#10202d]">
                Voir toutes les opérations
                <ArrowRight size={15} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="border-y border-gray-100 bg-[#f7f7f7] text-[10px] uppercase tracking-wider text-gray-400">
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
                      className="border-b border-gray-50 transition hover:bg-[#f7f7f7]/70"
                    >
                      <td className="px-6 py-4 text-xs font-semibold text-[#10202d]">
                        {transaction.reference}
                      </td>

                      <td className="px-6 py-4 text-xs font-medium text-gray-600">
                        {transaction.description}
                      </td>

                      <td className="px-6 py-4 text-xs text-gray-400">
                        {transaction.date}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] text-gray-500">
                          {transaction.category}
                        </span>
                      </td>

                      <td
                        className={`px-6 py-4 text-xs font-bold ${
                          transaction.type === 'income'
                            ? 'text-emerald-600'
                            : 'text-red-500'
                        }`}
                      >
                        {transaction.amount}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            transaction.status === 'Validée'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {transaction.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          aria-label={`Options pour ${transaction.reference}`}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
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
            <h3 className="mb-4 font-bold text-[#10202d]">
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
                    className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#c7a667]/40 hover:shadow-md"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c7a667]/10 text-[#a48750]">
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#10202d]">
                        {action.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {action.description}
                      </p>
                    </div>

                    <ArrowRight size={17} className="shrink-0 text-gray-300" />
                  </button>
                )
              })}
            </div>
          </section>

        </div>
      </main>
    </div>
  )
}

function ShieldCheckIcon() {
  return <Wallet size={19} />
}
