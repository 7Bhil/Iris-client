import { useEffect, useState } from 'react'
import { verifyMfaChallenge } from '../authApi'
import MfaCodeInput from './MfaCodeInput'

export default function MfaVerifyForm({
  messages,
  challengeId,
  onAuthenticated,
  onBackToLogin,
}) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [lockoutSeconds, setLockoutSeconds] = useState(0)

  useEffect(() => {
    if (lockoutSeconds <= 0) return undefined
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [lockoutSeconds])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading || lockoutSeconds > 0) return

    const cleanCode = code.replace(/\D/g, '')
    if (cleanCode.length !== 6) {
      setErrorMsg(messages.mfa.incompleteCode)
      return
    }

    setLoading(true)
    setErrorMsg('')

    try {
      const session = await verifyMfaChallenge({ challengeId, code: cleanCode })
      if (session?.access_token && session?.user) {
        onAuthenticated(session)
        return
      }
      setErrorMsg(messages.mfa.invalidCode)
    } catch (err) {
      if (err?.status === 423 || err?.status === 429 || err?.code === 'ACCOUNT_LOCKED' || err?.code === 'TOO_MANY_REQUESTS') {
        const delay = err?.retryAfterSeconds || 60
        setLockoutSeconds(delay)
        setErrorMsg(messages.login.accountLockedDefault)
      } else if (err?.status === 0 || err?.code === 'NETWORK_ERROR') {
        setErrorMsg(messages.login.networkError)
      } else {
        setErrorMsg(messages.mfa.invalidCode)
      }
    } finally {
      setLoading(false)
    }
  }

  const isLocked = lockoutSeconds > 0

  return (
    <section aria-labelledby="iris-mfa-heading">
      <h1 id="iris-mfa-heading" className="iris-card-title">
        {messages.mfa.title}
      </h1>
      <p className="iris-card-subtitle">{messages.mfa.subtitle}</p>

      <form
        className="iris-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={loading ? 'true' : 'false'}
      >
        {isLocked && (
          <div role="alert" aria-live="assertive" data-testid="mfa-lockout-alert" className="iris-alert iris-alert-warning">
            <span className="iris-alert-title">{messages.login.accountLockedTitle}</span>
            <span>{errorMsg || messages.login.accountLockedDefault} </span>
            <strong>{messages.login.retryIn(lockoutSeconds)}</strong>
          </div>
        )}

        {!isLocked && errorMsg && (
          <div id="iris-mfa-error" role="alert" aria-live="assertive" data-testid="mfa-error-alert" className="iris-alert iris-alert-error">
            {errorMsg}
          </div>
        )}

        <div className="iris-field">
          <MfaCodeInput
            value={code}
            onChange={(next) => {
              setCode(next)
              if (errorMsg) setErrorMsg('')
            }}
            disabled={loading || isLocked}
            hasError={Boolean(errorMsg)}
            describedBy={errorMsg ? 'iris-mfa-error iris-mfa-helper' : 'iris-mfa-helper'}
            messages={messages}
          />
          <p id="iris-mfa-helper" className="iris-field-hint">
            {messages.mfa.helper}
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || isLocked}
          className="iris-btn iris-btn-primary"
        >
          {loading && <span className="iris-spinner" aria-hidden="true" />}
          <span>{loading ? messages.mfa.submitting : messages.mfa.submit}</span>
        </button>

        {loading && (
          <p className="iris-sr-only" role="status" aria-live="polite">
            {messages.mfa.submitting}
          </p>
        )}
      </form>

      <div className="iris-actions-footer">
        <button
          type="button"
          className="iris-link-btn"
          disabled={loading}
          onClick={onBackToLogin}
        >
          ← {messages.mfa.backToLogin}
        </button>
      </div>
    </section>
  )
}
