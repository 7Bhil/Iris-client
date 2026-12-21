import { useEffect, useState } from 'react'
import { loginWithPassword } from '../authApi'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginForm({
  messages,
  initialEmail = '',
  onAuthenticated,
  onMfaRequired,
  onNavigateForgot,
}) {
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [lockoutSeconds, setLockoutSeconds] = useState(0)

  useEffect(() => {
    if (lockoutSeconds <= 0) return undefined
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [lockoutSeconds])

  const validate = () => {
    const errors = {}
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      errors.email = messages.validation.emailRequired
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      errors.email = messages.validation.emailInvalid
    }
    if (!password) {
      errors.password = messages.validation.passwordRequired
    }
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading || lockoutSeconds > 0) return

    const clientErrors = validate()
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors)
      setFormError('')
      return
    }

    setLoading(true)
    setFieldErrors({})
    setFormError('')

    try {
      const result = await loginWithPassword({ email, password })
      if (result?.mfa_required && result?.challenge_id) {
        onMfaRequired({
          challengeId: result.challenge_id,
          email: email.trim().toLowerCase(),
        })
        return
      }
      if (result?.access_token && result?.user) {
        onAuthenticated(result)
        return
      }
      setFormError(messages.login.invalidCredentials)
    } catch (err) {
      if (err?.status === 423 || err?.status === 429 || err?.code === 'ACCOUNT_LOCKED' || err?.code === 'TOO_MANY_REQUESTS') {
        const delay = err?.retryAfterSeconds || 60
        setLockoutSeconds(delay)
        setFormError(messages.login.accountLockedDefault)
      } else if (err?.status === 422 && err?.fields && Object.keys(err.fields).length > 0) {
        setFieldErrors(err.fields)
      } else if (err?.status === 0 || err?.code === 'NETWORK_ERROR') {
        setFormError(messages.login.networkError)
      } else {
        // Anti-énumération : ne jamais révéler si l'adresse e-mail existe
        setFormError(messages.login.invalidCredentials)
      }
    } finally {
      setLoading(false)
    }
  }

  const isLocked = lockoutSeconds > 0

  return (
    <section aria-labelledby="iris-login-heading">
      <h1 id="iris-login-heading" className="iris-card-title">
        {messages.login.title}
      </h1>
      <p className="iris-card-subtitle">{messages.login.subtitle}</p>

      <form
        className="iris-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={loading ? 'true' : 'false'}
      >
        {isLocked && (
          <div role="alert" aria-live="assertive" data-testid="login-lockout-alert" className="iris-alert iris-alert-warning">
            <span className="iris-alert-title">{messages.login.accountLockedTitle}</span>
            <span>{formError || messages.login.accountLockedDefault} </span>
            <strong>{messages.login.retryIn(lockoutSeconds)}</strong>
          </div>
        )}

        {!isLocked && formError && (
          <div role="alert" aria-live="assertive" data-testid="login-error-alert" className="iris-alert iris-alert-error">
            {formError}
          </div>
        )}

        <div className="iris-field">
          <label htmlFor="iris-login-email" className="iris-label">
            {messages.login.emailLabel}
          </label>
          <input
            id="iris-login-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            disabled={loading || isLocked}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }))
            }}
            placeholder={messages.login.emailPlaceholder}
            aria-invalid={fieldErrors.email ? 'true' : 'false'}
            aria-describedby={fieldErrors.email ? 'iris-login-email-error' : 'iris-login-email-hint'}
            className={`iris-input ${fieldErrors.email ? 'is-error' : ''}`}
          />
          {fieldErrors.email ? (
            <p id="iris-login-email-error" role="alert" className="iris-field-error">
              {fieldErrors.email}
            </p>
          ) : (
            <p id="iris-login-email-hint" className="iris-field-hint">
              {messages.login.emptyHint}
            </p>
          )}
        </div>

        <div className="iris-field">
          <div className="iris-label-row">
            <label htmlFor="iris-login-password" className="iris-label">
              {messages.login.passwordLabel}
            </label>
            <button
              type="button"
              className="iris-link-btn"
              disabled={loading}
              onClick={() => onNavigateForgot(email.trim())}
            >
              {messages.login.forgotLink}
            </button>
          </div>
          <div className="iris-input-wrap">
            <input
              id="iris-login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              disabled={loading || isLocked}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }))
              }}
              placeholder={messages.login.passwordPlaceholder}
              aria-invalid={fieldErrors.password ? 'true' : 'false'}
              aria-describedby={fieldErrors.password ? 'iris-login-password-error' : undefined}
              className={`iris-input iris-input-has-toggle ${fieldErrors.password ? 'is-error' : ''}`}
            />
            <button
              type="button"
              className="iris-password-toggle"
              aria-label={showPassword ? messages.login.hidePassword : messages.login.showPassword}
              aria-pressed={showPassword}
              disabled={loading || isLocked}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? messages.login.hidePasswordShort : messages.login.showPasswordShort}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="iris-login-password-error" role="alert" className="iris-field-error">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || isLocked}
          className="iris-btn iris-btn-primary"
        >
          {loading && <span className="iris-spinner" aria-hidden="true" />}
          <span>{loading ? messages.login.submitting : messages.login.submit}</span>
        </button>

        {loading && (
          <p className="iris-sr-only" role="status" aria-live="polite">
            {messages.login.submitting}
          </p>
        )}
      </form>
    </section>
  )
}
