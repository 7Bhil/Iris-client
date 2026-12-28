
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

import ProtectedRoute from './ProtectedRoute'
import { useAuth } from '../auth/useAuth'

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}))

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('autorise l’accès à un utilisateur authentifié', () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      isOffline: false,
    })

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={<h1>Tableau de bord</h1>}
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Tableau de bord' }),
    ).toBeInTheDocument()
  })

  it('redirige un utilisateur non authentifié vers la connexion', () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      isOffline: false,
    })

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<h1>Page de connexion</h1>} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={<h1>Tableau de bord</h1>}
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Page de connexion' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('heading', { name: 'Tableau de bord' }),
    ).not.toBeInTheDocument()
  })

  it('affiche un chargement pendant la vérification de la session', () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
      isOffline: false,
    })

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<h1>Page de connexion</h1>} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={<h1>Tableau de bord</h1>}
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.getByText('Vérification de votre session...'),
    ).toBeInTheDocument()
  })
})
