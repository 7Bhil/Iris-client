
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ThemeForm from '../ThemeForm.jsx'

const translations = {
  'theme.title': 'Apparence',
  'theme.description': 'Personnalisez votre interface.',
  'theme.light': 'Clair',
  'theme.lightDescription': 'Utiliser le thème clair.',
  'theme.dark': 'Sombre',
  'theme.darkDescription': 'Utiliser le thème sombre.',
  'theme.system': 'Système',
  'theme.systemDescription': 'Suivre les préférences de votre appareil.',
  'theme.saved': 'Préférence de thème enregistrée.',
  'settings.save': 'Enregistrer',
}

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => translations[key] ?? key,
  }),
}))

describe('ThemeForm', () => {
  let matchMediaMock

  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')

    matchMediaMock = vi.fn().mockReturnValue({
      matches: false,
      media: '(prefers-color-scheme: dark)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })

    vi.stubGlobal('matchMedia', matchMediaMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('affiche les trois choix de thème', () => {
    render(<ThemeForm />)

    expect(screen.getByRole('button', { name: /clair/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sombre/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /système/i })).toBeInTheDocument()
  })

  it('utilise le thème clair par défaut', () => {
    render(<ThemeForm />)

    expect(localStorage.getItem('iris_theme')).toBeNull()

    const lightButton = screen.getByRole('button', { name: /clair/i })

    expect(lightButton).toHaveClass('border-[#c7a667]')
  })

  it('charge le thème enregistré dans localStorage', () => {
    localStorage.setItem('iris_theme', 'dark')

    render(<ThemeForm />)

    const darkButton = screen.getByRole('button', { name: /sombre/i })

    expect(darkButton).toHaveClass('border-[#c7a667]')
  })

  it('permet de sélectionner le thème sombre', () => {
    render(<ThemeForm />)

    fireEvent.click(screen.getByRole('button', { name: /sombre/i }))

    expect(
      screen.getByRole('button', { name: /sombre/i })
    ).toHaveClass('border-[#c7a667]')
  })

  it('enregistre et applique le thème sombre', () => {
    render(<ThemeForm />)

    fireEvent.click(screen.getByRole('button', { name: /sombre/i }))
    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(localStorage.getItem('iris_theme')).toBe('dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(
      screen.getByText('Préférence de thème enregistrée.')
    ).toBeInTheDocument()
  })

  it('enregistre et applique le thème clair', () => {
    document.documentElement.classList.add('dark')

    render(<ThemeForm />)

    fireEvent.click(screen.getByRole('button', { name: /clair/i }))
    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(localStorage.getItem('iris_theme')).toBe('light')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('applique le thème sombre si le système préfère le mode sombre', () => {
    matchMediaMock.mockReturnValue({
      matches: true,
      media: '(prefers-color-scheme: dark)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })

    render(<ThemeForm />)

    fireEvent.click(screen.getByRole('button', { name: /système/i }))
    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(localStorage.getItem('iris_theme')).toBe('system')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('applique le thème clair si le système préfère le mode clair', () => {
    render(<ThemeForm />)

    fireEvent.click(screen.getByRole('button', { name: /système/i }))
    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(localStorage.getItem('iris_theme')).toBe('system')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('efface le message de confirmation après un changement de sélection', () => {
    render(<ThemeForm />)

    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(
      screen.getByText('Préférence de thème enregistrée.')
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /sombre/i }))

    expect(
      screen.queryByText('Préférence de thème enregistrée.')
    ).not.toBeInTheDocument()
  })
})
