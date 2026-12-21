import { useEffect, useState } from 'react'
import { getAuthMessages } from './i18n'
import { logoutAuthSession } from './authApi'
import LoginForm from './components/LoginForm'
import MfaVerifyForm from './components/MfaVerifyForm'
import ForgotPasswordForm from './components/ForgotPasswordForm'
import ResetPasswordForm from './components/ResetPasswordForm'
import './auth.css'

function resolveInitialView() {
  if (typeof window === 'undefined') {
    return { view: 'login', email: '', token: '' }
  }
  const path = window.location.pathname.toLowerCase()
  const params = new URLSearchParams(window.location.search)
  const email = params.get('email') || ''
  const token = params.get('token') || ''

  if (path.includes('reset-password') || token) {
    return { view: 'reset', email, token }
  }
  if (path.includes('forgot-password')) {
    return { view: 'forgot', email, token: '' }
  }
  return { view: 'login', email, token: '' }
}

export default function AuthFlow({ initialLocale = 'fr' }) {
  const initial = resolveInitialView()

  const [locale, setLocale] = useState(initialLocale)
  const [view, setView] = useState(initial.view) // login | mfa | forgot | reset
  const [draftEmail, setDraftEmail] = useState(initial.email)
  const [resetToken, setResetToken] = useState(initial.token)
  const [mfaChallengeId, setMfaChallengeId] = useState('')
  const [session, setSession] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  const messages = getAuthMessages(locale)

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale
    }
  }, [locale])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logoutAuthSession(session?.access_token)
    } finally {
      setSession(null)
      setMfaChallengeId('')
      setView('login')
      setLoggingOut(false)
    }
  }

  return (
    <div className="iris-auth-shell">
      <aside className="iris-auth-aside" aria-label="Iris">
        <div className="iris-brand-header">
          <div className="iris-brand-mark">
            <span className="iris-brand-icon" aria-hidden="true">Ir</span>
            <span className="iris-brand-name">Iris</span>
          </div>
        </div>

        <div className="iris-aside-body">
          <h2 className="iris-aside-title">{messages.brandSubtitle}</h2>
          <p className="iris-aside-copy">
            {locale === 'fr'
              ? 'Gestion comptable multi-sociétés, contrôle d’accès granulaire et traçabilité d’audit.'
              : 'Multi-entity accounting, granular role-based access control, and full audit trail.'}
          </p>
        </div>

        <div className="iris-aside-footer">
          <span className="iris-security-pill">{messages.secureBadge}</span>
        </div>
      </aside>

      <main className="iris-auth-main">
        <div className="iris-auth-topbar">
          <div
            className="iris-lang-switch"
            role="group"
            aria-label={messages.langLabel}
          >
            <button
              type="button"
              className="iris-lang-btn"
              aria-pressed={locale === 'fr'}
              onClick={() => setLocale('fr')}
            >
              FR
            </button>
            <button
              type="button"
              className="iris-lang-btn"
              aria-pressed={locale === 'en'}
              onClick={() => setLocale('en')}
            >
              EN
            </button>
          </div>
        </div>

        <div className="iris-auth-card-wrap">
          <div className="iris-auth-card">
            {session ? (
              <section aria-labelledby="iris-session-heading" data-testid="auth-session-panel">
                <h1 id="iris-session-heading" className="iris-card-title">
                  {messages.authenticated.welcome(session.user?.name || session.user?.email || 'Utilisateur')}
                </h1>
                <p className="iris-card-subtitle">{messages.authenticated.title}</p>

                <div className="iris-session-summary">
                  <div className="iris-session-row">
                    <span className="iris-session-key">{messages.authenticated.roleLabel}</span>
                    <span className="iris-session-val">{session.user?.role || '—'}</span>
                  </div>
                  <div className="iris-session-row">
                    <span className="iris-session-key">{messages.authenticated.scopeLabel}</span>
                    <span className="iris-session-val">{session.user?.scope?.company_id || '—'}</span>
                  </div>
                  <div className="iris-session-row">
                    <span className="iris-session-key">{messages.authenticated.mfaLabel}</span>
                    <span className="iris-session-val">
                      {session.user?.mfa_enabled
                        ? messages.authenticated.mfaActive
                        : messages.authenticated.mfaInactive}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="iris-btn iris-btn-secondary"
                  disabled={loggingOut}
                  onClick={handleLogout}
                >
                  {loggingOut ? messages.authenticated.loggingOut : messages.authenticated.logout}
                </button>
              </section>
            ) : view === 'mfa' ? (
              <MfaVerifyForm
                messages={messages}
                challengeId={mfaChallengeId}
                onAuthenticated={(nextSession) => setSession(nextSession)}
                onBackToLogin={() => {
                  setMfaChallengeId('')
                  setView('login')
                }}
              />
            ) : view === 'forgot' ? (
              <ForgotPasswordForm
                messages={messages}
                initialEmail={draftEmail}
                onBackToLogin={() => setView('login')}
                onGoToReset={(emailVal) => {
                  setDraftEmail(emailVal)
                  setView('reset')
                }}
              />
            ) : view === 'reset' ? (
              <ResetPasswordForm
                messages={messages}
                initialEmail={draftEmail}
                initialToken={resetToken}
                onBackToLogin={(emailVal) => {
                  if (emailVal) setDraftEmail(emailVal)
                  setResetToken('')
                  setView('login')
                }}
              />
            ) : (
              <LoginForm
                messages={messages}
                initialEmail={draftEmail}
                onAuthenticated={(nextSession) => setSession(nextSession)}
                onMfaRequired={({ challengeId, email }) => {
                  setDraftEmail(email)
                  setMfaChallengeId(challengeId)
                  setView('mfa')
                }}
                onNavigateForgot={(emailVal) => {
                  setDraftEmail(emailVal)
                  setView('forgot')
                }}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
