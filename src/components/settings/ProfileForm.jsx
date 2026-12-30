
import { useEffect, useState } from 'react'
import {
  UserRound,
  Mail,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import { useAuth } from '../../auth/useAuth.js'

export default function ProfileForm() {
  const { user, updateProfile, isAuthenticated } = useAuth()

  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
  })

  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setForm({
      name: user?.name ?? '',
      email: user?.email ?? '',
    })
  }, [user?.name, user?.email])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setErrors((current) => ({
      ...current,
      [name]: undefined,
    }))

    setMessage('')
  }

  function validateForm() {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = 'Le nom complet est obligatoire.'
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'Le nom doit contenir au moins 2 caractères.'
    }

    if (!form.email.trim()) {
      newErrors.email = "L'adresse e-mail est obligatoire."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "L'adresse e-mail n'est pas valide."
    }

    return newErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setMessage('')
    setErrors({})

    const validationErrors = validateForm()

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    if (!isAuthenticated) {
      setMessage(
        'Votre session a expiré. Veuillez vous reconnecter.'
      )
      return
    }

    const updatedProfile = {
      name: form.name.trim(),
      email: form.email.trim(),
    }

    setIsSaving(true)

    try {
      await updateProfile(updatedProfile)

      setMessage(
        'Votre profil a été mis à jour avec succès.'
      )

      setErrors({})
    } catch (error) {
      const serverErrors = error?.details?.errors

      if (serverErrors && typeof serverErrors === 'object') {
        setErrors({
          name: serverErrors.name?.[0],
          email: serverErrors.email?.[0],
        })
      } else {
        setMessage(
          error.message ||
          'Une erreur est survenue. Veuillez réessayer.'
        )
      }
    } finally {
      setIsSaving(false)
    }
  }

  const hasChanges =
    form.name !== (user?.name ?? '') ||
    form.email !== (user?.email ?? '')

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      {/* Informations personnelles */}
      <section className="space-y-5">
        <div>
          <h3 className="text-base font-semibold text-[#10202d]">
            Informations personnelles
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Modifiez les informations associées à votre compte IRIS.
          </p>
        </div>

        {/* Nom complet */}
        <div>
          <label
            htmlFor="profile-name"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Nom complet
          </label>

          <div className="relative">
            <UserRound
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="profile-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              disabled={isSaving}
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? 'profile-name-error' : undefined
              }
              className={`w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-[#c7a667]/30 ${
                errors.name
                  ? 'border-red-400'
                  : 'border-gray-200 focus:border-[#c7a667]'
              }`}
            />
          </div>

          {errors.name && (
            <p
              id="profile-name-error"
              role="alert"
              className="mt-2 text-xs text-red-600"
            >
              {errors.name}
            </p>
          )}
        </div>

        {/* Adresse e-mail */}
        <div>
          <label
            htmlFor="profile-email"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Adresse e-mail
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="profile-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              disabled={isSaving}
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? 'profile-email-error' : undefined
              }
              className={`w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-[#c7a667]/30 ${
                errors.email
                  ? 'border-red-400'
                  : 'border-gray-200 focus:border-[#c7a667]'
              }`}
            />
          </div>

          {errors.email && (
            <p
              id="profile-email-error"
              role="alert"
              className="mt-2 text-xs text-red-600"
            >
              {errors.email}
            </p>
          )}
        </div>
      </section>

      {/* Message de retour */}
      {message && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-xl p-4 text-sm ${
            message.includes('succès')
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {message.includes('succès') ? (
            <CheckCircle2 size={19} className="shrink-0" />
          ) : (
            <AlertCircle size={19} className="shrink-0" />
          )}

          <p>{message}</p>
        </div>
      )}

      {/* Bouton d'enregistrement */}
      <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
        <button
          type="submit"
          disabled={isSaving || !hasChanges}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#10202d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1b3548] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Enregistrement...
            </>
          ) : (
            <>
              <Save size={17} />
              Enregistrer les modifications
            </>
          )}
        </button>
      </div>
    </form>
  )
}
