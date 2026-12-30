
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, LoaderCircle } from 'lucide-react'

import { useAuth } from '../auth/useAuth.js'

export default function LogoutButton() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    try {
      setLoading(true)

      // Fermer la session et nettoyer les données locales
      await signOut()

      // Retourner à la page de connexion
      navigate('/login', { replace: true })
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <LoaderCircle size={18} className="animate-spin" />
      ) : (
        <LogOut size={18} />
      )}

      {loading ? 'Déconnexion...' : 'Se déconnecter'}
    </button>
  )
}
