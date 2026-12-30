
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
    // La réponse ne contient pas nécessairement du JSON.
  }

  if (!response.ok) {
    const message =
      result?.error?.message ||
      result?.message ||
      'Une erreur est survenue lors de la requête.'

    const details = result?.error?.details
      ? { errors: result.error.details }
      : result

    throw new AuthApiError(message, response.status, details)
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
 * Modification du profil et du mot de passe.
 */
export function updateProfile(accessToken, profile) {
  const body = {
    name: profile.name,
    email: profile.email,
  }

  if (profile.currentPassword && profile.newPassword) {
    body.current_password = profile.currentPassword
    body.new_password = profile.newPassword
  }

  return request('/auth/me', {
    method: 'PATCH',
    accessToken,
    body,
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
