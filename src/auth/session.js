
export const SESSION_STORAGE_KEY = 'iris_session'

/**
 * Récupère le stockage de session du navigateur.
 * On peut injecter un autre stockage pour faciliter les tests.
 */
function getStorage(storage) {
  if (storage) return storage

  try {
    return globalThis.sessionStorage
  } catch {
    return null
  }
}

/**
 * Transforme la réponse de connexion de l'API
 * en une session utilisable par le frontend.
 */
export function createSessionFromResponse(response, now = Date.now()) {
  const data = response?.data ?? response

  if (
    !data?.access_token ||
    !Number.isFinite(data.expires_in) ||
    data.expires_in <= 0 ||
    !data.user
  ) {
    throw new Error('Réponse de session invalide.')
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    expiresAt: now + data.expires_in * 1000,
    user: data.user,
  }
}

/**
 * Enregistre la session dans sessionStorage.
 */
export function saveSession(session, storage) {
  const target = getStorage(storage)

  if (!target) {
    throw new Error('Stockage de session indisponible.')
  }

  target.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

/**
 * Récupère la session enregistrée.
 */
export function getSession(storage) {
  const target = getStorage(storage)

  if (!target) return null

  try {
    const storedSession = target.getItem(SESSION_STORAGE_KEY)

    if (!storedSession) return null

    const session = JSON.parse(storedSession)

    if (
      !session ||
      typeof session.accessToken !== 'string' ||
      !Number.isFinite(session.expiresAt) ||
      !session.user
    ) {
      clearSession(target)
      return null
    }

    return session
  } catch {
    clearSession(target)
    return null
  }
}

/**
 * Vérifie si le token est expiré ou proche de l'expiration.
 */
export function isAccessTokenExpired(
  session,
  now = Date.now(),
  clockSkewMs = 30_000,
) {
  if (!session || !Number.isFinite(session.expiresAt)) {
    return true
  }

  return session.expiresAt <= now + clockSkewMs
}

/**
 * Supprime complètement la session locale.
 */
export function clearSession(storage) {
  const target = getStorage(storage)

  if (!target) return

  target.removeItem(SESSION_STORAGE_KEY)
}


/**
 * Met à jour les informations utilisateur dans la session.
 * Les tokens et la date d'expiration restent inchangés.
 */
export function updateSessionUser(user, storage) {
  const currentSession = getSession(storage)

  if (!currentSession) {
    throw new Error('Aucune session active.')
  }

  const updatedSession = {
    ...currentSession,
    user: {
      ...currentSession.user,
      ...user,
    },
  }

  saveSession(updatedSession, storage)

  return updatedSession
}
