import { useState } from 'react'
import { submitPasswordReset } from '../authApi'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ResetPasswordForm({
  messages,
  initialEmail = '',
  initialToken = '',
  onBackToLogin,
}) {
  const [email, setEmail] = useState(initialEmail)
  const [token, setToken] = useState(initialToken)
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [completed, setCompleted] = useState(false)

  const validate = () => {
    const errors = {}
    if (!email.trim()) {
      errors.email = messages.validation.emailRequired
    } else if (!EMAIL_RE.test(email.trim())) {
      errors.email = messages.validation.emailInvalid
    }
    if (!token.trim()) {
      errors.token = messages.validation.tokenRequired
    }
    if (!password) {
      errors.password = messages.validation.passwordRequired
    } else if (password.length < 8) {
      errors.password = messages.validation.passwordTooShort
    }
    if (!passwordConfirmation) {
      errors.password_confirmation = messages.validation.confirmRequired
    } else if (password !== passwordConfirmation) {
      errors.password_confirmation = messages.validation.confirmMismatch
    }
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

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
      await submitPasswordReset({
        token,
        email,
        password,
        passwordConfirmation,
      })
      setCompleted(true)
    } catch (err) {
      if (err?.status === 422 && err?.fields && Object.keys(err.fields).length > 0) {
        setFieldErrors(err.fields)
      } else if (err?.status === 0 || err?.code === 'NETWORK_ERROR') {
        setFormError(messages.login.networkError)
      } else {
        setFormError(err?.message || messages.login.invalidCredentials)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-labelledby="iris-reset-heading">
      <h1 id="iris-reset-heading" className="iris-card-title">
        {messages.reset.title}
      </h1>
      <p className="iris-card-subtitle">{messages.reset.subtitle}</p>

      {completed ? (
        <div className="iris-form">
          <div role="status" aria-live="polite" data-testid="reset-success-alert" className="iris-alert iris-alert-success">
            <span className="iris-alert-title">{messages.reset.successTitle}</span>
            <span>{messages.reset.successMessage}</span>
          </div>
          <button
            type="button"
            className="iris-btn iris-btn-primary"
            onClick={() => onBackToLogin(email.trim())}
          >
            {messages.reset.goToLogin}
          </button>
        </div>
      ) : (
        <form
          className="iris-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={loading ? 'true' : 'false'}
        >
          {formError && (
            <div role="alert" aria-live="assertive" className="iris-alert iris-alert-error">
              {formError}
            </div>
          )}

          <div className="iris-field">
            <label htmlFor="iris-reset-email" className="iris-label">
              {messages.reset.emailLabel}
            </label>
            <input
              id="iris-reset-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={loading}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }))
              }}
              aria-invalid={fieldErrors.email ? 'true' : 'false'}
              aria-describedby={fieldErrors.email ? 'iris-reset-email-error' : undefined}
              className={`iris-input ${fieldErrors.email ? 'is-error' : ''}`}
            />
            {fieldErrors.email && (
              <p id="iris-reset-email-error" role="alert" className="iris-field-error">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="iris-field">
            <label htmlFor="iris-reset-token" className="iris-label">
              {messages.reset.tokenLabel}
            </label>
            <input
              id="iris-reset-token"
              name="token"
              type="text"
              autoComplete="one-time-code"
              required
              disabled={loading}
              value={token}
              onChange={(e) => {
                setToken(e.target.value)
                if (fieldErrors.token) setFieldErrors((prev) => ({ ...prev, token: '' }))
              }}
              placeholder={messages.reset.tokenPlaceholder}
              aria-invalid={fieldErrors.token ? 'true' : 'false'}
              aria-describedby={fieldErrors.token ? 'iris-reset-token-error' : undefined}
              className={`iris-input ${fieldErrors.token ? 'is-error' : ''}`}
            />
            {fieldErrors.token && (
              <p id="iris-reset-token-error" role="alert" className="iris-field-error">
                {fieldErrors.token}
              </p>
            )}
          </div>

          <div className="iris-field">
            <label htmlFor="iris-reset-password" className="iris-label">
              {messages.reset.passwordLabel}
            </label>
            <input
              id="iris-reset-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              disabled={loading}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }))
              }}
              placeholder={messages.reset.passwordPlaceholder}
              aria-invalid={fieldErrors.password ? 'true' : 'false'}
              aria-describedby={fieldErrors.password ? 'iris-reset-password-error' : 'iris-reset-password-rule'}
              className={`iris-input ${fieldErrors.password ? 'is-error' : ''}`}
            />
            {fieldErrors.password ? (
              <p id="iris-reset-password-error" role="alert" className="iris-field-error">
                {fieldErrors.password}
              </p>
            ) : (
              <p id="iris-reset-password-rule" className="iris-field-hint">
                {messages.reset.passwordRule}
              </p>
            )}
          </div>

          <div className="iris-field">
            <label htmlFor="iris-reset-confirm" className="iris-label">
              {messages.reset.confirmLabel}
            </label>
            <input
              id="iris-reset-confirm"
              name="password_confirmation"
              type="password"
              autoComplete="new-password"
              required
              disabled={loading}
              value={passwordConfirmation}
              onChange={(e) => {
                setPasswordConfirmation(e.target.value)
                if (fieldErrors.password_confirmation) {
                  setFieldErrors((prev) => ({ ...prev, password_confirmation: '' }))
                }
              }}
              placeholder={messages.reset.confirmPlaceholder}
              aria-invalid={fieldErrors.password_confirmation ? 'true' : 'false'}
              aria-describedby={fieldErrors.password_confirmation ? 'iris-reset-confirm-error' : undefined}
              className={`iris-input ${fieldErrors.password_confirmation ? 'is-error' : ''}`}
            />
            {fieldErrors.password_confirmation && (
              <p id="iris-reset-confirm-error" role="alert" className="iris-field-error">
                {fieldErrors.password_confirmation}
              </p>
            )}
          </div>

          <button type="submit" disabled={loading} className="iris-btn iris-btn-primary">
            {loading && <span className="iris-spinner" aria-hidden="true" />}
            <span>{loading ? messages.reset.submitting : messages.reset.submit}</span>
          </button>
        </form>
      )}

      {!completed && (
        <div className="iris-actions-footer">
          <button type="button" className="iris-link-btn" disabled={loading} onClick={() => onBackToLogin(email.trim())}>
            ← {messages.reset.backToLogin}
          </button>
        </div>
      )}
    </section>
  )
}
