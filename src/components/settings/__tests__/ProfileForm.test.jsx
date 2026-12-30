
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ProfileForm from '../ProfileForm.jsx'

const mockUpdateProfile = vi.fn()

let mockAuth = {
  user: {
    name: 'Awa Soglo',
    email: 'awa@iris.local',
  },
  updateProfile: mockUpdateProfile,
  isAuthenticated: true,
}

vi.mock('../../../auth/useAuth.js', () => ({
  useAuth: () => mockAuth,
}))

describe('ProfileForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockAuth = {
      user: {
        name: 'Awa Soglo',
        email: 'awa@iris.local',
      },
      updateProfile: mockUpdateProfile,
      isAuthenticated: true,
    }
  })

  it('affiche les informations du profil', () => {
    render(<ProfileForm />)

    expect(screen.getByLabelText('Nom complet')).toHaveValue('Awa Soglo')
    expect(screen.getByLabelText('Adresse e-mail')).toHaveValue('awa@iris.local')
  })

  it('désactive le bouton si aucune modification', () => {
    render(<ProfileForm />)

    expect(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    ).toBeDisabled()
  })

  it('affiche une erreur si le nom est vide', async () => {
    render(<ProfileForm />)

    fireEvent.change(screen.getByLabelText('Nom complet'), {
      target: { value: ' ' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    )

    expect(await screen.findByText('Le nom complet est obligatoire.')).toBeInTheDocument()
    expect(mockUpdateProfile).not.toHaveBeenCalled()
  })

  it('affiche une erreur si le nom contient moins de 2 caractères', async () => {
    render(<ProfileForm />)

    fireEvent.change(screen.getByLabelText('Nom complet'), {
      target: { value: 'A' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    )

    expect(
      await screen.findByText('Le nom doit contenir au moins 2 caractères.')
    ).toBeInTheDocument()
  })

  it('affiche une erreur si l’adresse e-mail est invalide', async () => {
    render(<ProfileForm />)

    fireEvent.change(screen.getByLabelText('Adresse e-mail'), {
      target: { value: 'adresse-invalide' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    )

    expect(
      await screen.findByText("L'adresse e-mail n'est pas valide.")
    ).toBeInTheDocument()

    expect(mockUpdateProfile).not.toHaveBeenCalled()
  })

  it('met à jour le profil avec succès', async () => {
    mockUpdateProfile.mockResolvedValueOnce({})

    render(<ProfileForm />)

    fireEvent.change(screen.getByLabelText('Nom complet'), {
      target: { value: 'Awa Hounkpe' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    )

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledWith({
        name: 'Awa Hounkpe',
        email: 'awa@iris.local',
      })
    })

    expect(
      await screen.findByText('Votre profil a été mis à jour avec succès.')
    ).toBeInTheDocument()
  })

  it('affiche un message si la session a expiré', async () => {
    mockAuth.isAuthenticated = false

    render(<ProfileForm />)

    fireEvent.change(screen.getByLabelText('Nom complet'), {
      target: { value: 'Awa Hounkpe' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    )

    expect(
      await screen.findByText('Votre session a expiré. Veuillez vous reconnecter.')
    ).toBeInTheDocument()

    expect(mockUpdateProfile).not.toHaveBeenCalled()
  })

  it('affiche les erreurs renvoyées par le serveur', async () => {
    mockUpdateProfile.mockRejectedValueOnce({
      details: {
        errors: {
          name: ['Ce nom est déjà utilisé.'],
          email: ['Cette adresse e-mail est déjà utilisée.'],
        },
      },
    })

    render(<ProfileForm />)

    fireEvent.change(screen.getByLabelText('Nom complet'), {
      target: { value: 'Awa Hounkpe' },
    })

    fireEvent.change(screen.getByLabelText('Adresse e-mail'), {
      target: { value: 'awa.hounkpe@iris.local' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    )

    expect(await screen.findByText('Ce nom est déjà utilisé.')).toBeInTheDocument()
    expect(
      await screen.findByText('Cette adresse e-mail est déjà utilisée.')
    ).toBeInTheDocument()
  })

  it('affiche un message si une erreur inattendue survient', async () => {
    mockUpdateProfile.mockRejectedValueOnce(
      new Error('Erreur de connexion au serveur.')
    )

    render(<ProfileForm />)

    fireEvent.change(screen.getByLabelText('Nom complet'), {
      target: { value: 'Awa Hounkpe' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer les modifications/i })
    )

    expect(
      await screen.findByText('Erreur de connexion au serveur.')
    ).toBeInTheDocument()
  })
})
