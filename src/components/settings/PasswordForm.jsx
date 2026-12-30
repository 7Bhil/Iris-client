
import { useState } from 'react'
import {
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import { useAuth } from '../../auth/useAuth.js'

export default function PasswordForm() {
  const { user, updateProfile, isAuthenticated } = useAuth()

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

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

  function togglePassword(field) {
    setShowPasswords((current) => ({
      ...current,
      [field]: !current[field],
    }))
  }

  function validateForm() {
    const newErrors = {}

    if (!form.currentPassword) {
      newErrors.currentPassword = 'Saisissez votre mot de passe actuel.'
    }

    if (!form.newPassword) {
      newErrors.newPassword = 'Saisissez votre nouveau mot de passe.'
    } else if (form.newPassword.length < 8) {
      newErrors.newPassword =
        'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword =
        'Veuillez confirmer votre nouveau mot de passe.'
    } else if (form.newPassword !== form.confirmPassword) {
      newErrors.confirmPassword =
        'Les deux mots de passe ne correspondent pas.'
    }

    if (
      form.currentPassword &&
      form.newPassword &&
      form.currentPassword === form.newPassword
    ) {
      newErrors.newPassword =
        "Le nouveau mot de passe doit être différent de l'ancien."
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
      setMessage('Votre session a expiré. Veuillez vous reconnecter.')
      return
    }

    setIsSaving(true)

    try {
      await updateProfile({
        name: user?.name ?? '',
        email: user?.email ?? '',
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })

      setMessage('Votre mot de passe a été modifié avec succès.')

      setForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      setErrors({})
    } catch (error) {
      const serverErrors = error?.details?.errors

      if (serverErrors && typeof serverErrors === 'object') {
        setErrors({
          currentPassword:
            serverErrors.currentPassword?.[0] ||
            serverErrors.current_password?.[0],
          newPassword:
            serverErrors.newPassword?.[0] ||
            serverErrors.new_password?.[0],
          confirmPassword:
            serverErrors.confirmPassword?.[0] ||
            serverErrors.confirm_password?.[0],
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

  const fields = [
    {
      id: 'current-password',
      name: 'currentPassword',
      label: 'Mot de passe actuel',
      field: 'current',
      autoComplete: 'current-password',
    },
    {
      id: 'new-password',
      name: 'newPassword',
      label: 'Nouveau mot de passe',
      field: 'new',
      autoComplete: 'new-password',
    },
    {
      id: 'confirm-password',
      name: 'confirmPassword',
      label: 'Confirmer le nouveau mot de passe',
      field: 'confirm',
      autoComplete: 'new-password',
    },
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <h3 className="text-base font-semibold text-[#10202d]">
          Modifier votre mot de passe
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Choisissez un nouveau mot de passe pour protéger votre compte IRIS.
        </p>
      </div>

      <div className="space-y-5">
        {fields.map((item) => (
          <div key={item.id}>
            <label
              htmlFor={item.id}
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              {item.label}
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id={item.id}
                name={item.name}
                type={showPasswords[item.field] ? 'text' : 'password'}
                value={form[item.name]}
                onChange={handleChange}
                disabled={isSaving}
                autoComplete={item.autoComplete}
                aria-invalid={Boolean(errors[item.name])}
                aria-describedby={
                  errors[item.name] ? `${item.id}-error` : undefined
                }
                className={`w-full rounded-xl border bg-white py-3 pl-10 pr-12 text-sm outline-none transition focus:ring-2 focus:ring-[#c7a667]/30 ${
                  errors[item.name]
                    ? 'border-red-400'
                    : 'border-gray-200 focus:border-[#c7a667]'
                }`}
              />

              <button
                type="button"
                onClick={() => togglePassword(item.field)}
                disabled={isSaving}
                aria-label={
                  showPasswords[item.field]
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#10202d]"
              >
                {showPasswords[item.field] ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {errors[item.name] && (
              <p
                id={`${item.id}-error`}
                role="alert"
                className="mt-2 flex items-center gap-2 text-xs text-red-600"
              >
                <AlertCircle size={14} />
                {errors[item.name]}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-gray-50 p-4">
        <p className="text-sm font-medium text-[#10202d]">
          Conseils de sécurité
        </p>

        <p className="mt-1 text-xs leading-5 text-gray-500">
          Utilisez au minimum 8 caractères et privilégiez une combinaison
          de lettres, de chiffres et de caractères spéciaux.
        </p>
      </div>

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

      <div className="flex justify-end border-t border-gray-100 pt-6">
        <button
          type="submit"
         disabled={isSaving}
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
              Modifier mon mot de passe
            </>
          )}
        </button>
      </div>
    </form>
  )
}
