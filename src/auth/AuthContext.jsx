
import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  createSessionFromResponse,
  saveSession,
  getSession,
  isAccessTokenExpired,
  clearSession,
} from './session.js'

import {
  login as apiLogin,
  logout as apiLogout,
  refresh as apiRefresh,
} from './authApi.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  const refreshPromiseRef = useRef(null)
  const initializationRef = useRef(null)

  // Rafraîchissement du token avec déduplication des appels.
  const refreshSession = useCallback(async () => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current
    }

    const currentSession = getSession()

    if (!currentSession?.refreshToken) {
      clearSession()
      setSession(null)
      setUser(null)
      setStatus('unauthenticated')

      throw new Error('Aucun jeton de rafraîchissement disponible.')
    }

    const refreshPromise = (async () => {
      try {
        const response = await apiRefresh(currentSession.refreshToken)
        const newSession = createSessionFromResponse(response)

        saveSession(newSession)
        setSession(newSession)
        setUser(newSession.user)
        setStatus('authenticated')

        return newSession
      } catch (error) {
        if (error.status === 401 || error.status === 403) {
          // Le refresh token est invalide ou expiré.
          clearSession()
          setSession(null)
          setUser(null)
          setStatus('unauthenticated')
        } else if (!error.status) {
          // Erreur réseau : conserver la session locale.
          setStatus('offline')
        }

        // Les erreurs serveur temporaires ne suppriment pas la session.
        throw error
      } finally {
        refreshPromiseRef.current = null
      }
    })()

    refreshPromiseRef.current = refreshPromise

    return refreshPromise
  }, [])

  // Restauration de la session au démarrage.
  const initialize = useCallback(async () => {
    const storedSession = getSession()

    if (!storedSession) {
      setStatus(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'offline'
          : 'unauthenticated',
      )
      return
    }

    setSession(storedSession)
    setUser(storedSession.user)

    const browserOffline =
      typeof navigator !== 'undefined' && !navigator.onLine

    if (!isAccessTokenExpired(storedSession)) {
      setStatus(browserOffline ? 'offline' : 'authenticated')
      return
    }

    // Un token expiré ne permet pas l'accès hors ligne.
    if (browserOffline) {
      setStatus('offline')
      return
    }

    if (!storedSession.refreshToken) {
      clearSession()
      setSession(null)
      setUser(null)
      setStatus('unauthenticated')
      return
    }

    try {
      await refreshSession()
    } catch {
      // L'état est traité dans refreshSession.
    }
  }, [refreshSession])

  // Initialisation unique.
  useEffect(() => {
    if (!initializationRef.current) {
      initializationRef.current = initialize()
    }
  }, [initialize])

  // Surveillance de la connexion Internet.
  useEffect(() => {
    function handleOffline() {
      setStatus('offline')
    }

    async function handleOnline() {
      const currentSession = getSession()

      if (!currentSession) {
        setStatus('unauthenticated')
        return
      }

      setSession(currentSession)
      setUser(currentSession.user)

      const tokenExpiresSoon =
        currentSession.expiresAt <= Date.now() + 60_000

      if (isAccessTokenExpired(currentSession) || tokenExpiresSoon) {
        try {
          await refreshSession()
        } catch {
          // L'état est traité dans refreshSession.
        }
      } else {
        setStatus('authenticated')
      }
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)

    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [refreshSession])

  // Rafraîchissement automatique une minute avant expiration.
  useEffect(() => {
    if (status !== 'authenticated' || !session?.expiresAt) {
      return
    }

    const refreshDelay = Math.max(
      session.expiresAt - Date.now() - 60_000,
      0,
    )

    const timer = setTimeout(() => {
      refreshSession().catch(() => {
        // L'état est traité dans refreshSession.
      })
    }, refreshDelay)

    return () => clearTimeout(timer)
  }, [session, status, refreshSession])

  // Bloquer automatiquement l'accès dès l'expiration du token.
  useEffect(() => {
    if (!session?.expiresAt) {
      return
    }

    const expirationDelay = Math.max(
      session.expiresAt - Date.now(),
      0,
    )

    const timer = setTimeout(() => {
      setStatus((currentStatus) => {
        if (currentStatus === 'authenticated' || currentStatus === 'offline') {
          return 'unauthenticated'
        }

        return currentStatus
      })
    }, expirationDelay)

    return () => clearTimeout(timer)
  }, [session])

  // Connexion.
  const signIn = useCallback(async (credentials) => {
    setStatus('loading')

    try {
      const response = await apiLogin(credentials)

      if (response?.data?.mfa_required) {
        setStatus('unauthenticated')
        return response.data
      }

      const newSession = createSessionFromResponse(response)

      saveSession(newSession)
      setSession(newSession)
      setUser(newSession.user)
      setStatus('authenticated')

      return newSession
    } catch (error) {
      setStatus(!error.status ? 'offline' : 'unauthenticated')
      throw error
    }
  }, [])

  // Déconnexion.
  const signOut = useCallback(async () => {
    const currentSession = getSession()

    clearSession()
    setSession(null)
    setUser(null)
    setStatus('unauthenticated')

    if (currentSession?.accessToken) {
      try {
        await apiLogout(currentSession.accessToken)
      } catch {
        // La session locale est déjà supprimée.
      }
    }
  }, [])

  const isAuthenticated = Boolean(
    session && !isAccessTokenExpired(session, Date.now(), 0),
  )

  const value = {
    session,
    user,
    status,

    isAuthenticated,
    isLoading: status === 'loading',
    isOffline: status === 'offline',

    signIn,
    signOut,
    refreshSession,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
