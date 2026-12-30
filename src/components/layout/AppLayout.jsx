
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
  Menu,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'
import LogoutButton from '../LogoutButton.jsx'

const navigation = [
  {
    label: 'Tableau de bord',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Comptabilité',
    path: '/accounting',
    icon: BookOpen,
  },
  {
    label: 'Écritures comptables',
    path: '/entries',
    icon: FileText,
  },
  {
    label: 'Clients & Fournisseurs',
    path: '/partners',
    icon: Users,
  },
  {
    label: 'Trésorerie',
    path: '/treasury',
    icon: Wallet,
  },
  {
    label: 'Rapports financiers',
    path: '/reports',
    icon: ChartNoAxesCombined,
  },
]

export default function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">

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

          <nav className="space-y-1" aria-label="Navigation principale">
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                      isActive
                        ? 'bg-[#c7a667] font-semibold text-[#10202d] shadow-lg shadow-black/10'
                        : 'text-white/65 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#c7a667]/15 text-[#c7a667]">
              <Settings size={19} />
            </div>

            <p className="text-sm font-semibold">Espace sécurisé</p>
            <p className="mt-1 text-xs leading-5 text-white/45">
              Vos données comptables sont protégées.
            </p>
          </div>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `mt-4 flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                isActive
                  ? 'bg-[#c7a667] font-semibold text-[#10202d]'
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Settings size={19} />
            Paramètres
          </NavLink>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <main className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-8">

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-foreground hover:bg-muted lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-foreground">
                IRIS
              </h2>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Gestion comptable
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">

            <div className="hidden items-center gap-2 rounded-xl border border-border bg-muted px-3 py-2.5 md:flex">
              <Search size={17} className="text-muted-foreground" />
              <input
                type="search"
                placeholder="Rechercher..."
                aria-label="Rechercher"
                className="w-36 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>

            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl p-2.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-card bg-[#c7a667]" />
            </button>

            <div className="hidden h-8 w-px bg-border sm:block" />

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#10202d] text-sm font-bold text-[#c7a667]">
                  AC
                </div>

                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold text-foreground">
                    Administrateur
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    Espace entreprise
                  </p>
                </div>
              </div>

              <LogoutButton />
            </div>

          </div>
        </header>

        {/* CONTENU DE LA PAGE */}
        {children}

      </main>
    </div>
  )
}
