
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

import { AuthProvider } from './AuthContext.jsx'
import { useAuth } from './useAuth.js'
import { saveSession, clearSession } from './session.js'

import {
  refresh,
  logout,
} from './authApi.js'

vi.mock('./authApi.js', () => ({
  login: vi.fn(),
  refresh: vi.fn(),
  logout: vi.fn(),
  getCurrentUser: vi.fn(),
}))

const mockUser = {
  id: 1,
  name: 'Awa Comptable',
  email: 'awa@iris.local',
  role: 'admin',
}

function createMockSession(overrides = {}) {
  return {
    accessToken: 'old-access-token',
    refreshToken: 'old-refresh-token',
    expiresAt: Date.now() + 60 * 60 * 1000,
    user: mockUser,
    ...overrides,
  }
}

function createApiResponse(overrides = {}) {
  return {
    data: {
      access_token: 'new-access-token',
      refresh_token: 'new-refresh-token',
      expires_in: 3600,
      user: mockUser,
      ...overrides,
    },
  }
}

function AuthTestComponent() {
  const {
    user,
    status,
    isAuthenticated,
    signIn,
    signOut,
    refreshSession,
  } = useAuth()

  async function handleLogin() {
    await signIn({
      email: 'awa@iris.local',
      password: 'unit-test-login-value',
    })
  }

  async function handleRefresh() {
    try {
      await refreshSession()
    } catch {
      // L'erreur est volontairement absorbée dans ce test.
    }
  }

  return (
    <div>
      <p data-testid="status">{status}</p>

      <p data-testid="user">
        {user?.name || 'Aucun utilisateur'}
      </p>

      <p data-testid="authenticated">
        {String(isAuthenticated)}
      </p>

      <button onClick={handleLogin}>Connexion</button>
      <button onClick={signOut}>Déconnexion</button>
      <button onClick={handleRefresh}>Rafraîchir</button>
    </div>
  )
}

function renderAuth() {
  return render(
    <AuthProvider>
      <AuthTestComponent />
    </AuthProvider>,
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    clearSession()
    vi.clearAllMocks()

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    })
  })

  it('conserve l’accès à une session valide lorsque Internet est coupé', async () => {
    saveSession(createMockSession())

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    act(() => {
      fireEvent(window, new Event('offline'))
    })

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('offline')
    })

    expect(screen.getByTestId('authenticated')).toHaveTextContent('true')
    expect(screen.getByTestId('user')).toHaveTextContent('Awa Comptable')
  })

  it('rafraîchit la session lorsque la connexion revient et que le token approche de son expiration', async () => {
    saveSession(
      createMockSession({
        expiresAt: Date.now() + 5 * 60_000,
      }),
    )

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    // Simuler la perte de connexion.
    act(() => {
      fireEvent(window, new Event('offline'))
    })

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('offline')
    })

    // Simuler le passage du temps : le token approche de son expiration.
    saveSession(
      createMockSession({
        expiresAt: Date.now() + 45_000,
      }),
    )

    refresh.mockResolvedValue(createApiResponse())

    // Simuler le retour de la connexion.
    act(() => {
      fireEvent(window, new Event('online'))
    })

    await waitFor(() => {
      expect(refresh).toHaveBeenCalledTimes(1)
    })

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })
  })

  it('n’autorise pas l’accès avec un token expiré lorsque le navigateur est hors ligne', async () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })

    saveSession(
      createMockSession({
        expiresAt: Date.now() - 60_000,
      }),
    )

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('offline')
    })

    expect(screen.getByTestId('authenticated')).toHaveTextContent('false')
    expect(refresh).not.toHaveBeenCalled()
  })

  it('conserve une session valide en cas de panne réseau', async () => {
    saveSession(createMockSession())

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    refresh.mockRejectedValue(
      new Error('Impossible de contacter le serveur.'),
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Rafraîchir' }),
    )

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('offline')
    })

    expect(screen.getByTestId('user')).toHaveTextContent('Awa Comptable')
  })

  it('supprime la session si le refresh token est invalide', async () => {
    saveSession(createMockSession())

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    refresh.mockRejectedValue({
      status: 401,
      message: 'Refresh token invalide',
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Rafraîchir' }),
    )

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'unauthenticated',
      )
    })

    expect(screen.getByTestId('user')).toHaveTextContent(
      'Aucun utilisateur',
    )
  })

  it('conserve la session en cas d’erreur temporaire du serveur', async () => {
    saveSession(createMockSession())

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    refresh.mockRejectedValue({
      status: 503,
      message: 'Service temporairement indisponible',
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Rafraîchir' }),
    )

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    expect(screen.getByTestId('user')).toHaveTextContent('Awa Comptable')
  })

  it('restaure une session valide après le rechargement', async () => {
    saveSession(createMockSession())

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    expect(screen.getByTestId('user')).toHaveTextContent('Awa Comptable')
    expect(refresh).not.toHaveBeenCalled()
  })

  it('rafraîchit une session dont le token est expiré', async () => {
    saveSession(
      createMockSession({
        expiresAt: Date.now() - 60_000,
      }),
    )

    refresh.mockResolvedValue(createApiResponse())

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    expect(refresh).toHaveBeenCalledTimes(1)
    expect(refresh).toHaveBeenCalledWith('old-refresh-token')

    expect(screen.getByTestId('user')).toHaveTextContent('Awa Comptable')
  })

  it('évite plusieurs appels simultanés de rafraîchissement', async () => {
    saveSession(createMockSession())

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    let resolveRefresh

    refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve
        }),
    )

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Rafraîchir' }),
      )

      fireEvent.click(
        screen.getByRole('button', { name: 'Rafraîchir' }),
      )
    })

    expect(refresh).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveRefresh(createApiResponse())
    })

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })
  })

  it('supprime la session locale après la déconnexion', async () => {
    saveSession(createMockSession())

    logout.mockResolvedValue(null)

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'authenticated',
      )
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Déconnexion' }),
    )

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent(
        'unauthenticated',
      )
    })

    expect(screen.getByTestId('user')).toHaveTextContent(
      'Aucun utilisateur',
    )

    expect(screen.getByTestId('authenticated')).toHaveTextContent('false')

    expect(logout).toHaveBeenCalledWith('old-access-token')
  })
})
