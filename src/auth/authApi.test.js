
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

import {
  login,
  getCurrentUser,
  refresh,
  logout,
  AuthApiError,
} from './authApi.js'

describe('API Auth IRIS', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('envoie les identifiants lors de la connexion', async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: {
          access_token: 'access-123',
          refresh_token: 'refresh-123',
        },
      }),
    })

    await login({
      email: 'awa@iris.local',
      password: 'password123',
    })

    const [url, options] = fetch.mock.calls[0]

    expect(url).toBe('/api/v1/auth/login')
    expect(JSON.parse(options.body)).toEqual({
      email: 'awa@iris.local',
      password: 'password123',
    })
  })

  it('transmet le token pour récupérer le profil', async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: { id: 'usr_001', name: 'Awa' },
      }),
    })

    await getCurrentUser('access-123')

    const [, options] = fetch.mock.calls[0]

    expect(options.headers.Authorization).toBe('Bearer access-123')
  })

  it('envoie le refresh token pour renouveler la session', async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: { access_token: 'new-access' } }),
    })

    await refresh('refresh-123')

    const [, options] = fetch.mock.calls[0]

    expect(JSON.parse(options.body)).toEqual({
      refresh_token: 'refresh-123',
    })
  })

  it('gère une déconnexion sans contenu', async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 204,
    })

    const result = await logout('access-123')

    expect(result).toBeNull()
    expect(fetch.mock.calls[0][1].method).toBe('POST')
  })

  it('signale une erreur HTTP', async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: 'Identifiants invalides.' }),
    })

    await expect(
      login({ email: 'awa@iris.local', password: 'wrong' }),
    ).rejects.toBeInstanceOf(AuthApiError)
  })

  it('signale une erreur réseau', async () => {
    fetch.mockRejectedValue(new TypeError('Network error'))

    await expect(
      login({ email: 'awa@iris.local', password: 'password123' }),
    ).rejects.toThrow('Impossible de contacter le serveur.')
  })
})
