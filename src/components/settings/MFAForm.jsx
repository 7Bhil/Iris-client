
import { useState } from 'react'
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  LockKeyhole,
  LoaderCircle,
  Smartphone,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../auth/useAuth.js'

export default function MFAForm() {
  const { t } = useTranslation()
  const { user } = useAuth()

  // Simulation du rôle et de l'état MFA
  const userRole = user?.role?.toLowerCase() || 'comptable'
  const isAdmin = ['admin', 'administrateur', 'super_admin'].includes(userRole)

    const [isEnabled, setIsEnabled] = useState(() => {
    const savedState = localStorage.getItem('iris_mfa_enabled')

    // La MFA est obligatoire pour les administrateurs.
    if (isAdmin) {
         return true
    }

    return savedState === 'true'
    })

  const [verificationCode, setVerificationCode] = useState('')
  const [pendingAction, setPendingAction] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const startActivation = () => {
    setPendingAction('activate')
    setVerificationCode('')
    setMessage('')
    setError('')
  }

  const startDeactivation = () => {
    if (isAdmin) return

    setPendingAction('deactivate')
    setVerificationCode('')
    setMessage('')
    setError('')
  }

  const handleVerification = async (event) => {
    event.preventDefault()

    setError('')
    setMessage('')

    if (!/^\d{6}$/.test(verificationCode)) {
      setError(t('mfa.invalidCode'))
      return
    }

    setIsLoading(true)

    try {
      // Simulation : code de test en attendant le backend
      await new Promise((resolve) => setTimeout(resolve, 800))

      if (verificationCode !== '123456') {
        setError(t('mfa.incorrectCode'))
        return
      }

      const nextState = pendingAction === 'activate'

      setIsEnabled(nextState)
      localStorage.setItem('iris_mfa_enabled', String(nextState))

      setMessage(
        nextState ? t('mfa.activated') : t('mfa.deactivated'),
      )

      setPendingAction(null)
      setVerificationCode('')
    } catch {
      setError(t('mfa.operationError'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-[#10202d]">
          {t('mfa.title')}
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          {t('mfa.description')}
        </p>
      </div>

      {/* État de la MFA */}
      <div className="flex items-start gap-4 rounded-xl border border-gray-200 bg-gray-50 p-5">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
            isEnabled
              ? 'bg-green-100 text-green-700'
              : 'bg-amber-100 text-amber-700'
          }`}
        >
          {isEnabled ? (
            <ShieldCheck size={25} />
          ) : (
            <ShieldAlert size={25} />
          )}
        </div>

        <div className="flex-1">
          <p className="font-semibold text-[#10202d]">
            {isEnabled ? t('mfa.enabled') : t('mfa.disabled')}
          </p>

          <p className="mt-1 text-sm text-gray-500">
            {isEnabled
              ? t('mfa.enabledDescription')
              : t('mfa.disabledDescription')}
          </p>
        </div>
      </div>

      {/* Information administrateur */}
      {isAdmin && (
        <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-800">
          <LockKeyhole size={20} className="mt-0.5 shrink-0" />

          <p className="text-sm leading-6">
            {t('mfa.adminRequired')}
          </p>
        </div>
      )}

      {/* Activation ou désactivation */}
      {!pendingAction && (
        <div>
          {!isEnabled ? (
            <button
              type="button"
              onClick={startActivation}
              className="inline-flex items-center gap-2 rounded-lg bg-[#10202d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1b3548]"
            >
              <ShieldCheck size={18} />
              {t('mfa.activate')}
            </button>
          ) : (
            <button
              type="button"
              onClick={startDeactivation}
              disabled={isAdmin}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShieldAlert size={18} />
              {t('mfa.deactivate')}
            </button>
          )}
        </div>
      )}

      {/* Formulaire de vérification */}
      {pendingAction && (
        <form
          onSubmit={handleVerification}
          className="space-y-5 rounded-xl border border-gray-200 bg-white p-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#c7a667]/10 text-[#a88645]">
              <Smartphone size={21} />
            </div>

            <div>
              <h4 className="font-semibold text-[#10202d]">
                {t('mfa.verificationTitle')}
              </h4>

              <p className="text-sm text-gray-500">
                {t('mfa.verificationDescription')}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="mfa-code"
              className="mb-2 block text-sm font-medium text-[#10202d]"
            >
              {t('mfa.codeLabel')}
            </label>

            <input
              id="mfa-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={verificationCode}
              onChange={(event) =>
                setVerificationCode(
                  event.target.value.replace(/\D/g, '').slice(0, 6),
                )
              }
              placeholder="000000"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-xl tracking-[0.5em] text-[#10202d] outline-none transition focus:border-[#c7a667] focus:ring-2 focus:ring-[#c7a667]/20"
              required
            />
          </div>

          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            {t('mfa.demoCode')}
          </p>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isLoading || verificationCode.length !== 6}
              className="inline-flex items-center gap-2 rounded-lg bg-[#10202d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1b3548] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <CheckCircle2 size={17} />
              )}

              {isLoading ? t('mfa.verifying') : t('mfa.confirm')}
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setPendingAction(null)
                setVerificationCode('')
                setError('')
              }}
              className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              {t('mfa.cancel')}
            </button>
          </div>
        </form>
      )}

      {message && (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-green-600"
        >
          <CheckCircle2 size={18} />
          {message}
        </p>
      )}
    </div>
  )
}
