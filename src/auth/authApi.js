
import { apiUrl } from '../mocks/config.js'

/**
 * Erreur normalisée renvoyée par l'API.
 */
export class AuthApiError extends Error {
  constructor(message, status, details = null) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.details = details
  }
}

/**
 * Fonction centrale pour envoyer les requêtes HTTP.
 */
async function request(path, { method = 'GET', body, accessToken } = {}) {
  const headers = {
    Accept: 'application/json',
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  let response

  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      credentials: 'include',
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    throw new Error(
      'Impossible de contacter le serveur. Vérifie ta connexion.',
    )
  }

  if (response.status === 204) {
    return null
  }

  let result = null

  try {
    result = await response.json()
  } catch {
    // Certaines réponses HTTP peuvent ne pas contenir de JSON.
  }

  if (!response.ok) {
    const message =
      result?.message || 'Une erreur est survenue lors de la requête.'

    throw new AuthApiError(message, response.status, result)
  }

  return result
}

/**
 * Connexion de l'utilisateur.
 */
export function login(credentials) {
  return request('/auth/login', {
    method: 'POST',
    body: {
      email: credentials.email,
      password: credentials.password,
    },
  })
}

/**
 * Récupération de l'utilisateur connecté.
 */
export function getCurrentUser(accessToken) {
  return request('/auth/me', {
    accessToken,
  })
}

/**
 * Renouvellement des tokens.
 */
export function refresh(refreshToken) {
  return request('/auth/refresh', {
    method: 'POST',
    body: {
      refresh_token: refreshToken,
    },
  })
}

/**
 * Déconnexion.
 */
export function logout(accessToken) {
  return request('/auth/logout', {
    method: 'POST',
    accessToken,
  })
}
