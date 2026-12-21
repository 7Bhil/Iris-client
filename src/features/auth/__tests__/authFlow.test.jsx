import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse, delay } from 'msw'
import { setupServer } from 'msw/node'
import AuthFlow from '../AuthFlow'
import { authHandlers } from '../../../mocks/handlers/auth'
import { apiPattern } from '../../../mocks/config'

const server = setupServer(...authHandlers)

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  window.history.replaceState({}, '', '/')
  window.localStorage.clear()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

afterAll(() => {
  server.close()
})

describe('Iris Auth screens (Issue #19)', () => {
  it('handles login loading state, nominal authentication, no localStorage persistence, and logout', async () => {
    server.use(
      http.post(apiPattern('/auth/login'), async () => {
        await delay(60)
        return HttpResponse.json({
          data: {
            access_token: 'mock-access-token',
            refresh_token: 'mock-refresh-token',
            expires_in: 3600,
            user: {
              id: 'usr_01',
              email: 'awa@iris.local',
              name: 'Awa Comptable',
              role: 'accountant',
              mfa_enabled: true,
              scope: { company_id: 'cmp_01' },
            },
          },
        })
      }),
    )

    const user = userEvent.setup()
    render(<AuthFlow />)

    // Empty / initial state
    expect(screen.getByRole('heading', { name: /connexion à votre espace/i })).toBeInTheDocument()

    await user.type(screen.getByLabelText(/adresse e-mail professionnelle/i), 'awa@iris.local')
    await user.type(screen.getByLabelText(/^mot de passe$/i), 'SecretPass123!')

    await user.click(screen.getByRole('button', { name: /se connecter/i }))

    // Loading state
    expect(screen.getByRole('button', { name: /connexion en cours/i })).toBeDisabled()

    // Authenticated nominal state
    await waitFor(() => {
      expect(screen.getByTestId('auth-session-panel')).toBeInTheDocument()
    })
    expect(screen.getByText(/bienvenue, awa comptable/i)).toBeInTheDocument()
    expect(screen.getByText('accountant')).toBeInTheDocument()
    expect(screen.getByText('cmp_01')).toBeInTheDocument()

    // Security / RGPD: no token persisted in localStorage in Issue #19 scope
    expect(window.localStorage.length).toBe(0)

    // Logout returns to login
    await user.click(screen.getByRole('button', { name: /se déconnecter/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /connexion à votre espace/i })).toBeInTheDocument()
    })
  })

  it('shows client validation errors with accessible aria-invalid and aria-describedby', async () => {
    const user = userEvent.setup()
    render(<AuthFlow />)

    await user.click(screen.getByRole('button', { name: /se connecter/i }))

    const emailInput = screen.getByLabelText(/adresse e-mail professionnelle/i)
    const passwordInput = screen.getByLabelText(/^mot de passe$/i)

    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
    expect(emailInput).toHaveAttribute('aria-describedby', 'iris-login-email-error')
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true')
    expect(passwordInput).toHaveAttribute('aria-describedby', 'iris-login-password-error')
    expect(screen.getByText(/l’adresse e-mail est obligatoire/i)).toBeInTheDocument()
    expect(screen.getByText(/le mot de passe est obligatoire/i)).toBeInTheDocument()
  })

  it('displays identical generic anti-enumeration errors on invalid credentials and never logs secrets', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const user = userEvent.setup()
    render(<AuthFlow />)

    // Existing account with wrong password -> 401
    await user.type(screen.getByLabelText(/adresse e-mail professionnelle/i), 'awa@iris.local')
    await user.type(screen.getByLabelText(/^mot de passe$/i), 'wrong')
    await user.click(screen.getByRole('button', { name: /se connecter/i }))

    const firstAlert = await screen.findByTestId('login-error-alert')
    const firstMessage = firstAlert.textContent

    // Simulate unknown email returning 404 from a backend -> MUST show the exact same generic message
    server.use(
      http.post(apiPattern('/auth/login'), () =>
        HttpResponse.json(
          { error: { code: 'USER_NOT_FOUND', message: 'User does not exist' } },
          { status: 404 },
        ),
      ),
    )

    await user.clear(screen.getByLabelText(/adresse e-mail professionnelle/i))
    await user.type(screen.getByLabelText(/adresse e-mail professionnelle/i), 'inconnu@iris.local')
    await user.click(screen.getByRole('button', { name: /se connecter/i }))

    await waitFor(() => {
      expect(screen.getByTestId('login-error-alert')).toHaveTextContent(firstMessage)
    })
    expect(firstMessage).not.toMatch(/not found|existe|inconnu/i)

    // Ensure no sensitive data logged
    const allLogs = [...logSpy.mock.calls, ...errSpy.mock.calls, ...warnSpy.mock.calls]
      .flat()
      .join(' ')
    expect(allLogs).not.toContain('wrong')
    expect(allLogs).not.toContain('awa@iris.local')
  })

  it('displays remaining lockout countdown on 423/429 and re-enables form when delay expires', async () => {
    server.use(
      http.post(apiPattern('/auth/login'), () =>
        HttpResponse.json(
          {
            error: {
              code: 'ACCOUNT_LOCKED',
              message: 'Compte verrouille.',
              retry_after: 3,
            },
          },
          {
            status: 423,
            headers: { 'Retry-After': '3' },
          },
        ),
      ),
    )

    render(<AuthFlow />)

    fireEvent.change(screen.getByLabelText(/adresse e-mail professionnelle/i), {
      target: { value: 'locked@iris.local' },
    })
    fireEvent.change(screen.getByLabelText(/^mot de passe$/i), {
      target: { value: 'BadPass123!' },
    })

    vi.useFakeTimers({ shouldAdvanceTime: true })
    fireEvent.click(screen.getByRole('button', { name: /se connecter/i }))

    await waitFor(() => {
      expect(screen.getByTestId('login-lockout-alert')).toBeInTheDocument()
    })
    expect(screen.getByTestId('login-lockout-alert')).toHaveTextContent(/3 secondes/i)
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeDisabled()

    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByTestId('login-lockout-alert')).toHaveTextContent(/2 secondes/i)

    await act(async () => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.queryByTestId('login-lockout-alert')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeEnabled()
  })

  it('supports full MFA flow: invalid code, keyboard navigation, paste, screen-reader live status, and valid verification', async () => {
    const user = userEvent.setup()
    render(<AuthFlow />)

    await user.type(screen.getByLabelText(/adresse e-mail professionnelle/i), 'mfa@iris.local')
    await user.type(screen.getByLabelText(/^mot de passe$/i), 'ValidPass123!')
    await user.click(screen.getByRole('button', { name: /se connecter/i }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /vérification en deux étapes/i })).toBeInTheDocument()
    })

    // Screen-reader group & live status
    expect(screen.getByRole('group', { name: /code de vérification mfa à 6 chiffres/i })).toBeInTheDocument()
    expect(screen.getByText(/6 chiffres restants/i)).toBeInTheDocument()

    const digitInputs = [1, 2, 3, 4, 5, 6].map((idx) =>
      screen.getByLabelText(new RegExp(`chiffre ${idx} sur 6`, 'i')),
    )

    // Keyboard navigation: ArrowRight, ArrowLeft, End, Home, Backspace
    digitInputs[0].focus()
    expect(digitInputs[0]).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(digitInputs[1]).toHaveFocus()

    await user.keyboard('{End}')
    expect(digitInputs[5]).toHaveFocus()

    await user.keyboard('{Home}')
    expect(digitInputs[0]).toHaveFocus()

    // Typing advances focus automatically and updates aria-live status
    await user.type(digitInputs[0], '0')
    expect(digitInputs[1]).toHaveFocus()
    expect(screen.getByText(/5 chiffres restants/i)).toBeInTheDocument()

    // Backspace deletes previous digit when current slot is empty
    await user.keyboard('{Backspace}')
    expect(digitInputs[0]).toHaveFocus()
    expect(digitInputs[0]).toHaveValue('')

    // Paste invalid 6-digit code '000000' -> error alert
    fireEvent.paste(digitInputs[0], {
      clipboardData: { getData: () => '000000' },
    })
    expect(screen.getByText(/les 6 chiffres sont saisis/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /vérifier le code/i }))
    await waitFor(() => {
      expect(screen.getByTestId('mfa-error-alert')).toHaveTextContent(/invalide ou expiré/i)
    })

    // Paste valid 6-digit code '123456' -> authenticated session
    fireEvent.paste(digitInputs[0], {
      clipboardData: { getData: () => '123-456' },
    })
    expect(digitInputs.map((el) => el.value).join('')).toBe('123456')

    await user.click(screen.getByRole('button', { name: /vérifier le code/i }))
    await waitFor(() => {
      expect(screen.getByTestId('auth-session-panel')).toBeInTheDocument()
    })
  })

  it('keeps forgot-password response neutral (anti-enumeration) for both 202 and 404 responses', async () => {
    const user = userEvent.setup()
    render(<AuthFlow />)

    await user.click(screen.getByRole('button', { name: /mot de passe oublié/i }))
    expect(screen.getByRole('heading', { name: /mot de passe oublié/i })).toBeInTheDocument()

    await user.type(screen.getByLabelText(/adresse e-mail professionnelle/i), 'awa@iris.local')
    await user.click(screen.getByRole('button', { name: /envoyer le lien/i }))

    const success202 = await screen.findByTestId('forgot-success-alert')
    const expectedText = success202.textContent

    // Now test with backend returning 404 for unknown email
    cleanup()
    server.use(
      http.post(apiPattern('/auth/forgot-password'), () =>
        HttpResponse.json({ error: { code: 'NOT_FOUND', message: 'Not found' } }, { status: 404 }),
      ),
    )

    render(<AuthFlow />)
    await user.click(screen.getByRole('button', { name: /mot de passe oublié/i }))
    await user.type(screen.getByLabelText(/adresse e-mail professionnelle/i), 'nobody@iris.local')
    await user.click(screen.getByRole('button', { name: /envoyer le lien/i }))

    const success404 = await screen.findByTestId('forgot-success-alert')
    expect(success404.textContent).toBe(expectedText)
  })

  it('validates password confirmation and completes password reset flow from URL query params', async () => {
    window.history.replaceState(
      {},
      '',
      '/reset-password?email=awa@iris.local&token=reset_tok_987',
    )

    const user = userEvent.setup()
    render(<AuthFlow />)

    expect(screen.getByRole('heading', { name: /réinitialiser le mot de passe/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/adresse e-mail professionnelle/i)).toHaveValue('awa@iris.local')
    expect(screen.getByLabelText(/jeton de réinitialisation/i)).toHaveValue('reset_tok_987')

    await user.type(screen.getByLabelText(/^nouveau mot de passe$/i), 'NewStrongPass123!')
    await user.type(screen.getByLabelText(/confirmer le nouveau mot de passe/i), 'DifferentPass123!')
    await user.click(screen.getByRole('button', { name: /enregistrer le nouveau mot de passe/i }))

    expect(screen.getByText(/la confirmation du mot de passe ne correspond pas/i)).toBeInTheDocument()

    await user.clear(screen.getByLabelText(/confirmer le nouveau mot de passe/i))
    await user.type(screen.getByLabelText(/confirmer le nouveau mot de passe/i), 'NewStrongPass123!')
    await user.click(screen.getByRole('button', { name: /enregistrer le nouveau mot de passe/i }))

    await waitFor(() => {
      expect(screen.getByTestId('reset-success-alert')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /se connecter maintenant/i }))
    expect(screen.getByRole('heading', { name: /connexion à votre espace/i })).toBeInTheDocument()
  })

  it('switches interface language between FR and EN and updates document lang attribute', async () => {
    const user = userEvent.setup()
    render(<AuthFlow />)

    expect(document.documentElement.lang).toBe('fr')
    expect(screen.getByRole('button', { name: /afficher le mot de passe/i })).toHaveTextContent('Afficher')

    await user.click(screen.getByRole('button', { name: 'EN' }))

    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByRole('heading', { name: /sign in to your workspace/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /show password/i })).toHaveTextContent('Show')
  })
})
