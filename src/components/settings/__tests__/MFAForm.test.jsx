
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import MFAForm from '../MFAForm.jsx'

const { mockUser } = vi.hoisted(() => ({
  mockUser: { role: 'comptable' },
}))

const translations = {
  'mfa.title': 'Authentification à deux facteurs',
  'mfa.description': 'Sécurisez votre compte.',
  'mfa.enabled': 'MFA activée',
  'mfa.disabled': 'MFA désactivée',
  'mfa.enabledDescription': 'Votre compte est protégé.',
  'mfa.disabledDescription': 'Votre compte n’est pas protégé.',
  'mfa.adminRequired': 'La MFA est obligatoire pour les administrateurs.',
  'mfa.activate': 'Activer la MFA',
  'mfa.deactivate': 'Désactiver la MFA',
  'mfa.verificationTitle': 'Vérification',
  'mfa.verificationDescription': 'Saisissez votre code de vérification.',
  'mfa.codeLabel': 'Code de vérification',
  'mfa.demoCode': 'Code de démonstration : 123456',
  'mfa.invalidCode': 'Le code doit contenir 6 chiffres.',
  'mfa.incorrectCode': 'Le code saisi est incorrect.',
  'mfa.activated': 'MFA activée avec succès.',
  'mfa.deactivated': 'MFA désactivée avec succès.',
  'mfa.operationError': 'Une erreur est survenue.',
  'mfa.verifying': 'Vérification...',
  'mfa.confirm': 'Confirmer',
  'mfa.cancel': 'Annuler',
}

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => translations[key] ?? key,
  }),
}))

vi.mock('../../../auth/useAuth.js', () => ({
  useAuth: () => ({
    user: mockUser,
  }),
}))

describe('MFAForm', () => {
  beforeEach(() => {
    localStorage.clear()
    mockUser.role = 'comptable'
  })

  it('affiche le titre et la description de la MFA', () => {
    render(<MFAForm />)

    expect(
      screen.getByText('Authentification à deux facteurs')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Sécurisez votre compte.')
    ).toBeInTheDocument()
  })

  it('affiche la MFA comme désactivée par défaut', () => {
    render(<MFAForm />)

    expect(screen.getByText('MFA désactivée')).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /activer la mfa/i })
    ).toBeInTheDocument()
  })

  it('récupère l’état MFA enregistré dans localStorage', () => {
    localStorage.setItem('iris_mfa_enabled', 'true')

    render(<MFAForm />)

    expect(screen.getByText('MFA activée')).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /désactiver la mfa/i })
    ).toBeInTheDocument()
  })

  it('affiche le formulaire de vérification lors de l’activation', () => {
    render(<MFAForm />)

    fireEvent.click(
      screen.getByRole('button', { name: /activer la mfa/i })
    )

    expect(screen.getByLabelText('Code de vérification')).toBeInTheDocument()

    expect(
      screen.getByText('Code de démonstration : 123456')
    ).toBeInTheDocument()
  })

  it('désactive le bouton de confirmation tant que le code ne contient pas 6 chiffres', () => {
    render(<MFAForm />)

    fireEvent.click(
      screen.getByRole('button', { name: /activer la mfa/i })
    )

    const input = screen.getByLabelText('Code de vérification')
    const confirmButton = screen.getByRole('button', { name: 'Confirmer' })

    expect(confirmButton).toBeDisabled()

    fireEvent.change(input, { target: { value: '123' } })

    expect(confirmButton).toBeDisabled()

    fireEvent.change(input, { target: { value: '123456' } })

    expect(confirmButton).toBeEnabled()
  })

  it('supprime les caractères non numériques du code saisi', () => {
    render(<MFAForm />)

    fireEvent.click(
      screen.getByRole('button', { name: /activer la mfa/i })
    )

    const input = screen.getByLabelText('Code de vérification')

    fireEvent.change(input, {
      target: { value: '12ab34!56' },
    })

    expect(input).toHaveValue('123456')
  })

  it('affiche une erreur lorsque le code est incorrect', async () => {
    render(<MFAForm />)

    fireEvent.click(
      screen.getByRole('button', { name: /activer la mfa/i })
    )

    fireEvent.change(screen.getByLabelText('Code de vérification'), {
      target: { value: '654321' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Confirmer' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Le code saisi est incorrect.'
    )

    expect(localStorage.getItem('iris_mfa_enabled')).toBeNull()
  })

  it('active la MFA avec le bon code', async () => {
    render(<MFAForm />)

    fireEvent.click(
      screen.getByRole('button', { name: /activer la mfa/i })
    )

    fireEvent.change(screen.getByLabelText('Code de vérification'), {
      target: { value: '123456' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Confirmer' }))

    expect(
      await screen.findByText('MFA activée avec succès.', {}, {
        timeout: 2000,
      })
    ).toBeInTheDocument()

    expect(localStorage.getItem('iris_mfa_enabled')).toBe('true')
    expect(screen.getByText('MFA activée')).toBeInTheDocument()
  })

  it('annule une opération de vérification', () => {
    render(<MFAForm />)

    fireEvent.click(
      screen.getByRole('button', { name: /activer la mfa/i })
    )

    fireEvent.change(screen.getByLabelText('Code de vérification'), {
      target: { value: '123456' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))

    expect(
      screen.queryByLabelText('Code de vérification')
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /activer la mfa/i })
    ).toBeInTheDocument()
  })

  it('désactive la MFA avec le bon code', async () => {
    localStorage.setItem('iris_mfa_enabled', 'true')

    render(<MFAForm />)

    fireEvent.click(
      screen.getByRole('button', { name: /désactiver la mfa/i })
    )

    fireEvent.change(screen.getByLabelText('Code de vérification'), {
      target: { value: '123456' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Confirmer' }))

    expect(
      await screen.findByText('MFA désactivée avec succès.', {}, {
        timeout: 2000,
      })
    ).toBeInTheDocument()

    expect(localStorage.getItem('iris_mfa_enabled')).toBe('false')
    expect(screen.getByText('MFA désactivée')).toBeInTheDocument()
  })

  it('active automatiquement la MFA pour un administrateur', () => {
    mockUser.role = 'admin'

    render(<MFAForm />)

    expect(screen.getByText('MFA activée')).toBeInTheDocument()

    expect(
      screen.getByText('La MFA est obligatoire pour les administrateurs.')
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /désactiver la mfa/i })
    ).toBeDisabled()
  })

  it('maintient la MFA activée pour un administrateur même si localStorage indique false', () => {
    mockUser.role = 'admin'
    localStorage.setItem('iris_mfa_enabled', 'false')

    render(<MFAForm />)

    expect(screen.getByText('MFA activée')).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /désactiver la mfa/i })
    ).toBeDisabled()
  })

  it('ne force pas l’activation de la MFA pour un comptable', () => {
    mockUser.role = 'comptable'
    localStorage.setItem('iris_mfa_enabled', 'false')

    render(<MFAForm />)

    expect(screen.getByText('MFA désactivée')).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /activer la mfa/i })
    ).toBeEnabled()
  })
})
