
import { describe, it, expect, beforeEach } from 'vitest'

import {
  SESSION_STORAGE_KEY,
  createSessionFromResponse,
  saveSession,
  getSession,
  isAccessTokenExpired,
  clearSession,
} from './session.js'

function createFakeStorage() {
  const data = new Map()

  return {
    getItem(key) {
      return data.get(key) ?? null
    },

    setItem(key, value) {
      data.set(key, value)
    },

    removeItem(key) {
      data.delete(key)
    },
  }
}

describe('Gestion de session IRIS', () => {
  let storage

  beforeEach(() => {
    storage = createFakeStorage()
  })

  it('crée une session à partir de la réponse API', () => {
    const now = 1000000

    const session = createSessionFromResponse(
      {
        data: {
          access_token: 'access-123',
          refresh_token: 'refresh-123',
          expires_in: 3600,
          user: { id: 'usr_001', name: 'Awa' },
        },
      },
      now,
    )

    expect(session.accessToken).toBe('access-123')
    expect(session.refreshToken).toBe('refresh-123')
    expect(session.expiresAt).toBe(now + 3600000)
    expect(session.user.name).toBe('Awa')
  })

  it('refuse une réponse API invalide', () => {
    expect(() => createSessionFromResponse({ data: {} }))
      .toThrow('Réponse de session invalide.')
  })

  it('enregistre et récupère une session', () => {
    const session = {
      accessToken: 'access-123',
      refreshToken: 'refresh-123',
      expiresAt: 2000000,
      user: { id: 'usr_001', name: 'Awa' },
    }

    saveSession(session, storage)

    expect(getSession(storage)).toEqual(session)
  })

  it('retourne null si aucune session n’existe', () => {
    expect(getSession(storage)).toBeNull()
  })

  it('détecte un token expiré', () => {
    const session = { expiresAt: 1000000 }

    expect(isAccessTokenExpired(session, 1000000)).toBe(true)
  })

  it('détecte un token encore valide', () => {
    const session = { expiresAt: 2000000 }

    expect(isAccessTokenExpired(session, 1000000)).toBe(false)
  })

  it('supprime la session lors de la déconnexion', () => {
    saveSession(
      {
        accessToken: 'access-123',
        refreshToken: 'refresh-123',
        expiresAt: 2000000,
        user: { id: 'usr_001' },
      },
      storage,
    )

    clearSession(storage)

    expect(storage.getItem(SESSION_STORAGE_KEY)).toBeNull()
    expect(getSession(storage)).toBeNull()
  })
})
