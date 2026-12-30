
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PasswordForm from '../PasswordForm'
import { useAuth } from '../../../auth/useAuth'

vi.mock('../../../auth/useAuth', () => ({
  useAuth: vi.fn(),
}))

describe('PasswordForm', () => {
  const updateProfile = vi.fn()

  const testPasswords = {
    current: '11111111',
    next: '22222222',
    different: '33333333',
  }

  beforeEach(() => {
    vi.clearAllMocks()

    useAuth.mockReturnValue({
      user: {
        name: 'Awa',
        email: 'awa@iris.local',
      },
      updateProfile,
      isAuthenticated: true,
    })

    updateProfile.mockResolvedValue({
      success: true,
    })
  })

  function fillPasswordFields({
    current = testPasswords.current,
    newPassword = testPasswords.next,
    confirm = testPasswords.next,
  } = {}) {
    fireEvent.change(
      screen.getByLabelText(/^Mot de passe actuel$/i),
      { target: { value: current } }
    )

    fireEvent.change(
      screen.getByLabelText(/^Nouveau mot de passe$/i),
      { target: { value: newPassword } }
    )

    fireEvent.change(
      screen.getByLabelText(/^Confirmer le nouveau mot de passe$/i),
      { target: { value: confirm } }
    )
  }

  it('affiche les champs du formulaire', () => {
    render(<PasswordForm />)

    expect(
      screen.getByLabelText(/^Mot de passe actuel$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^Nouveau mot de passe$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^Confirmer le nouveau mot de passe$/i)
    ).toBeInTheDocument()
  })

  it('refuse un formulaire vide', async () => {
    const user = userEvent.setup()
    render(<PasswordForm />)

    await user.click(
      screen.getByRole('button', {
        name: /modifier mon mot de passe/i,
      })
    )

    expect(updateProfile).not.toHaveBeenCalled()
  })

  it('refuse un nouveau mot de passe trop court', async () => {
    const user = userEvent.setup()
    render(<PasswordForm />)

    fillPasswordFields({
      newPassword: 'short',
      confirm: 'short',
    })

    await user.click(
      screen.getByRole('button', {
        name: /modifier mon mot de passe/i,
      })
    )

    expect(updateProfile).not.toHaveBeenCalled()
  })

  it('refuse lorsque les deux nouveaux mots de passe sont différents', async () => {
    const user = userEvent.setup()
    render(<PasswordForm />)

    fillPasswordFields({
      newPassword: testPasswords.next,
      confirm: testPasswords.different,
    })

    await user.click(
      screen.getByRole('button', {
        name: /modifier mon mot de passe/i,
      })
    )

    expect(updateProfile).not.toHaveBeenCalled()
  })

  it('refuse de réutiliser le mot de passe actuel', async () => {
    const user = userEvent.setup()
    render(<PasswordForm />)

    fillPasswordFields({
      current: testPasswords.current,
      newPassword: testPasswords.current,
      confirm: testPasswords.current,
    })

    await user.click(
      screen.getByRole('button', {
        name: /modifier mon mot de passe/i,
      })
    )

    expect(updateProfile).not.toHaveBeenCalled()
  })

  it('permet de modifier le mot de passe avec des valeurs valides', async () => {
    const user = userEvent.setup()
    render(<PasswordForm />)

    fillPasswordFields()

    await user.click(
      screen.getByRole('button', {
        name: /modifier mon mot de passe/i,
      })
    )

    await waitFor(() => {
      expect(updateProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          currentPassword: testPasswords.current,
          newPassword: testPasswords.next,
        })
      )
    })
  })

  it('affiche un message de succès après la modification', async () => {
    const user = userEvent.setup()
    render(<PasswordForm />)

    fillPasswordFields()

    await user.click(
      screen.getByRole('button', {
        name: /modifier mon mot de passe/i,
      })
    )

    expect(
      await screen.findByText(
        /votre mot de passe a été modifié avec succès/i
      )
    ).toBeInTheDocument()
  })

  it('vide les champs après une modification réussie', async () => {
    const user = userEvent.setup()
    render(<PasswordForm />)

    fillPasswordFields()

    await user.click(
      screen.getByRole('button', {
        name: /modifier mon mot de passe/i,
      })
    )

    await screen.findByText(
      /votre mot de passe a été modifié avec succès/i
    )

    expect(
      screen.getByLabelText(/^Mot de passe actuel$/i)
    ).toHaveValue('')

    expect(
      screen.getByLabelText(/^Nouveau mot de passe$/i)
    ).toHaveValue('')

    expect(
      screen.getByLabelText(/^Confirmer le nouveau mot de passe$/i)
    ).toHaveValue('')
  })
})
