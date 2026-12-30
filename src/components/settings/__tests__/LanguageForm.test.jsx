
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LanguageForm from '../LanguageForm.jsx'

const mockChangeLanguage = vi.fn()

let mockI18n = {
  language: 'fr',
  changeLanguage: mockChangeLanguage,
}

const translations = {
  'language.title': 'Langue de l’application',
  'language.description': 'Choisissez votre langue préférée.',
  'language.saved': 'Préférence linguistique enregistrée.',
  'settings.save': 'Enregistrer',
}

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => translations[key] ?? key,
    i18n: mockI18n,
  }),
}))

describe('LanguageForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()

    mockI18n = {
      language: 'fr',
      changeLanguage: mockChangeLanguage,
    }

    mockChangeLanguage.mockResolvedValue(undefined)

    document.documentElement.lang = 'fr'
  })

  it('affiche les deux langues disponibles', () => {
    render(<LanguageForm />)

    expect(screen.getByText('Français')).toBeInTheDocument()
    expect(screen.getByText('English')).toBeInTheDocument()
  })

  it('sélectionne le français par défaut', () => {
    render(<LanguageForm />)

    expect(screen.getByRole('radio', { name: /français/i })).toBeChecked()
    expect(screen.getByRole('radio', { name: /english/i })).not.toBeChecked()
  })

  it('permet de sélectionner l’anglais', () => {
    render(<LanguageForm />)

    fireEvent.click(screen.getByRole('radio', { name: /english/i }))

    expect(screen.getByRole('radio', { name: /english/i })).toBeChecked()
    expect(screen.getByRole('radio', { name: /français/i })).not.toBeChecked()
  })

  it('change la langue et enregistre la préférence', async () => {
    render(<LanguageForm />)

    fireEvent.click(screen.getByRole('radio', { name: /english/i }))

    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    await waitFor(() => {
      expect(mockChangeLanguage).toHaveBeenCalledWith('en')
    })

    expect(localStorage.getItem('iris_language')).toBe('en')
    expect(document.documentElement.lang).toBe('en')

    expect(
      await screen.findByText('Préférence linguistique enregistrée.')
    ).toBeInTheDocument()
  })

  it('conserve le français si aucune autre langue n’est sélectionnée', async () => {
    render(<LanguageForm />)

    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    await waitFor(() => {
      expect(mockChangeLanguage).toHaveBeenCalledWith('fr')
    })

    expect(localStorage.getItem('iris_language')).toBe('fr')
    expect(document.documentElement.lang).toBe('fr')
  })

  it('efface le message après un changement de sélection', async () => {
    render(<LanguageForm />)

    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(
      await screen.findByText('Préférence linguistique enregistrée.')
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: /english/i }))

    expect(
      screen.queryByText('Préférence linguistique enregistrée.')
    ).not.toBeInTheDocument()
  })

  it('affiche un message si le changement de langue échoue', async () => {
    mockChangeLanguage.mockRejectedValueOnce(
      new Error('Language change failed')
    )

    render(<LanguageForm />)

    fireEvent.click(screen.getByRole('radio', { name: /english/i }))

    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(
      await screen.findByText('Unable to save your language preference.')
    ).toBeInTheDocument()

    expect(localStorage.getItem('iris_language')).toBeNull()
  })
})
