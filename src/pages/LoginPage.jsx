
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  ChartNoAxesCombined,
  BookOpenCheck,
  Users,
  Smartphone,
  ArrowRight,
} from 'lucide-react'

import { useAuth } from '../auth/useAuth.js'
import accountingBg from '../assets/images/accounting-bg.png'

const features = [
  {
    icon: ShieldCheck,
    title: 'Comptabilité sécurisée',
    description: 'Protégez vos données et vos opérations comptables.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Suivi financier',
    description: 'Suivez vos performances et votre trésorerie.',
  },
  {
    icon: BookOpenCheck,
    title: 'Gestion comptable',
    description: 'Organisez vos écritures selon le référentiel SYSCOHADA.',
  },
  {
    icon: Smartphone,
    title: 'Accessible partout',
    description: 'Retrouvez votre espace de travail sur vos appareils.',
  },
]

export default function LoginPage() {
  const { signIn } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  // Destination après connexion
  const redirectTo = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError(
        'Veuillez renseigner votre adresse e-mail et votre mot de passe.',
      )
      return
    }

    try {
      setLoading(true)

      const result = await signIn({
        email: email.trim(),
        password,
      })

      // Vérifier si une authentification supplémentaire est nécessaire
      if (result?.mfa_required) {
        setError(
          'Une vérification supplémentaire est nécessaire. La page de vérification sera bientôt disponible.',
        )
        return
      }

      // Connexion réussie : redirection vers le tableau de bord
      navigate(redirectTo, { replace: true })

    } catch (err) {
      setError(
        err.message || 'Impossible de vous connecter. Veuillez réessayer.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#10202d] bg-cover bg-center px-4 py-8 sm:px-8"
      style={{
        backgroundImage: `
          linear-gradient(
            rgba(16, 32, 45, 0.78),
            rgba(16, 32, 45, 0.88)
          ),
          url(${accountingBg})
        `,
      }}
    >
      {/* Décoration de l'arrière-plan */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#c7a667]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[450px] w-[450px] rounded-full bg-[#c7a667]/10 blur-3xl" />

      {/* Carte principale */}
      <section className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl lg:grid-cols-[1.08fr_0.92fr]">

        {/* Partie gauche : présentation */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#10202d] px-7 py-9 text-white sm:px-10 sm:py-12 lg:px-12">

          <div className="pointer-events-none absolute -right-24 top-20 h-64 w-64 rounded-full border border-[#c7a667]/15" />
          <div className="pointer-events-none absolute -right-12 top-32 h-40 w-40 rounded-full border border-[#c7a667]/15" />

          <div className="relative z-10">

            {/* Logo */}
            <div className="mb-12 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#c7a667]/40 bg-[#c7a667]/10">
                <span className="text-xl font-bold text-[#c7a667]">
                  I
                </span>
              </div>

              <div>
                <p className="text-2xl font-bold tracking-[0.18em]">
                  IRIS
                </p>
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/50">
                  Gestion comptable
                </p>
              </div>
            </div>

            {/* Présentation */}
            <div className="max-w-md">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#c7a667]/30 bg-[#c7a667]/10 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c7a667]" />
                <span className="text-xs font-medium tracking-wide text-[#c7a667]">
                  Votre partenaire comptable
                </span>
              </div>

              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Pilotez votre
                <span className="block text-[#c7a667]">
                  comptabilité
                </span>
                en toute sérénité.
              </h1>

              <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
                Une solution pensée pour simplifier votre gestion,
                organiser vos opérations et vous offrir une meilleure
                visibilité sur vos finances.
              </p>
            </div>

            {/* Avantages */}
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {features.map((feature) => {
                const Icon = feature.icon

                return (
                  <div key={feature.title} className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c7a667]/20 bg-white/5 text-[#c7a667]">
                      <Icon size={19} strokeWidth={1.8} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-white/50">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Bas de la partie gauche */}
          <div className="relative z-10 mt-12 border-t border-white/10 pt-5">
            <div className="flex items-center gap-2 text-xs text-white/40">
              <ShieldCheck size={15} className="text-[#c7a667]" />
              Un environnement conçu pour votre gestion comptable.
            </div>
          </div>
        </div>

        {/* Partie droite : formulaire */}
        <div className="flex flex-col justify-center bg-[#f7f7f7] px-7 py-10 sm:px-12 lg:px-14">

          <div className="mx-auto w-full max-w-sm">

            {/* En-tête formulaire */}
            <div className="mb-9">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#10202d] text-[#c7a667]">
                <Users size={23} />
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#c7a667]">
                Espace personnel
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-[#10202d]">
                Bienvenue !
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Connectez-vous pour accéder à votre espace de travail.
              </p>
            </div>

            {/* Message d'erreur */}
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Formulaire */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#10202d]"
                >
                  Adresse e-mail
                </label>

                <div className="group relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition group-focus-within:text-[#c7a667]"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nom@entreprise.com"
                    disabled={loading}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm text-[#10202d] outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#c7a667] focus:ring-4 focus:ring-[#c7a667]/10 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Mot de passe */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#10202d]"
                  >
                    Mot de passe
                  </label>

                  <button
                    type="button"
                    className="text-xs font-semibold text-[#a48750] transition hover:text-[#10202d]"
                    onClick={() =>
                      setError(
                        'La page de récupération du mot de passe sera disponible prochainement.',
                      )
                    }
                  >
                    Mot de passe oublié ?
                  </button>
                </div>

                <div className="group relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition group-focus-within:text-[#c7a667]"
                  />

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Entrez votre mot de passe"
                    disabled={loading}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-12 text-sm text-[#10202d] outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#c7a667] focus:ring-4 focus:ring-[#c7a667]/10 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={
                      showPassword
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe'
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#10202d]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Connexion */}
              <button
                type="submit"
                disabled={loading}
                className="group mt-3 flex w-full items-center justify-center gap-3 rounded-xl bg-[#10202d] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#10202d]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#1a3548] hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-[#c7a667]/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Connexion en cours...
                  </>
                ) : (
                  <>
                    Se connecter
                    <ArrowRight
                      size={18}
                      className="text-[#c7a667] transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Sécurité */}
            <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#c7a667]/20 bg-[#c7a667]/5 p-4">
              <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#a48750]" />
              <p className="text-xs leading-5 text-gray-500">
                Vos informations sont confidentielles.
                Veillez à ne jamais partager vos identifiants de connexion.
              </p>
            </div>

            {/* Copyright */}
            <div className="mt-8 border-t border-gray-200 pt-5 text-center">
              <p className="text-xs text-gray-400">
                © 2026 IRIS — Logiciel de comptabilité SYSCOHADA
              </p>
              <p className="mt-2 text-[10px] text-gray-400">
                Tous droits réservés.
              </p>
            </div>

          </div>
        </div>
      </section>
    </main>
  )
}
