import { useState } from 'react'
import { requestPasswordReset } from '../authApi'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordForm({
  messages,
  initialEmail = '',
  onBackToLogin,
  onGoToReset,
}) {
  const [email, setEmail] = useState(initialEmail)
  const [loading, setLoading] = useState(false)
  const [fieldError, setFieldError] = useState('')
  const [networkError, setNetworkError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    const trimmed = email.trim()
    if (!trimmed) {
      setFieldError(messages.validation.emailRequired)
      return
    }
    if (!EMAIL_RE.test(trimmed)) {
      setFieldError(messages.validation.emailInvalid)
      return
    }

    setLoading(true)
    setFieldError('')
    setNetworkError('')

    try {
      await requestPasswordReset({ email: trimmed })
      setSubmitted(true)
    } catch (err) {
      if (err?.status === 0 || err?.code === 'NETWORK_ERROR') {
        setNetworkError(messages.login.networkError)
      } else if (err?.status === 422 && err?.fields?.email) {
        setFieldError(err.fields.email)
      } else {
        // Anti-énumération : même en cas d'utilisateur absent (ex: 404), conserver une réponse neutre
        setSubmitted(true)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-labelledby="iris-forgot-heading">
      <h1 id="iris-forgot-heading" className="iris-card-title">
        {messages.forgot.title}
      </h1>
      <p className="iris-card-subtitle">{messages.forgot.subtitle}</p>

      {submitted ? (
        <div role="status" aria-live="polite" data-testid="forgot-success-alert" className="iris-alert iris-alert-success">
          <span className="iris-alert-title">{messages.forgot.successTitle}</span>
          <span>{messages.forgot.successMessage}</span>
        </div>
      ) : (
        <form
          className="iris-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={loading ? 'true' : 'false'}
        >
          {networkError && (
            <div role="alert" aria-live="assertive" className="iris-alert iris-alert-error">
              {networkError}
            </div>
          )}

          <div className="iris-field">
            <label htmlFor="iris-forgot-email" className="iris-label">
              {messages.forgot.emailLabel}
            </label>
            <input
              id="iris-forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={loading}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldError) setFieldError('')
              }}
              placeholder={messages.forgot.emailPlaceholder}
              aria-invalid={fieldError ? 'true' : 'false'}
              aria-describedby={fieldError ? 'iris-forgot-email-error' : undefined}
              className={`iris-input ${fieldError ? 'is-error' : ''}`}
            />
            {fieldError && (
              <p id="iris-forgot-email-error" role="alert" className="iris-field-error">
                {fieldError}
              </p>
            )}
          </div>

          <button type="submit" disabled={loading} className="iris-btn iris-btn-primary">
            {loading && <span className="iris-spinner" aria-hidden="true" />}
            <span>{loading ? messages.forgot.submitting : messages.forgot.submit}</span>
          </button>
        </form>
      )}

      <div className="iris-actions-footer">
        <button type="button" className="iris-link-btn" disabled={loading} onClick={onBackToLogin}>
          ← {messages.forgot.backToLogin}
        </button>
        <button
          type="button"
          className="iris-link-btn"
          disabled={loading}
          onClick={() => onGoToReset(email.trim())}
        >
          {messages.forgot.haveTokenLink}
        </button>
      </div>
    </section>
  )
}
