
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Sun, Moon, Monitor, Check, Save } from 'lucide-react'

const themes = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
  { id: 'system', icon: Monitor },
]

export default function ThemeForm() {
  const { t } = useTranslation()

  const [theme, setTheme] = useState(
    () => localStorage.getItem('iris_theme') || 'light',
  )

  const [message, setMessage] = useState('')

  const applyTheme = (selectedTheme) => {
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)',
    ).matches

    const isDark =
      selectedTheme === 'dark' ||
      (selectedTheme === 'system' && prefersDark)

    document.documentElement.classList.toggle('dark', isDark)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    localStorage.setItem('iris_theme', theme)
    applyTheme(theme)

    setMessage(t('theme.saved'))
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-[#10202d]">
          {t('theme.title')}
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          {t('theme.description')}
        </p>
      </div>

      <div className="space-y-3">
        {themes.map((item) => {
          const Icon = item.icon
          const isSelected = theme === item.id

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTheme(item.id)
                setMessage('')
              }}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                isSelected
                  ? 'border-[#c7a667] bg-[#c7a667]/10'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 text-[#10202d]">
                  <Icon size={21} />
                </div>

                <div>
                  <p className="font-medium text-[#10202d]">
                    {t(`theme.${item.id}`)}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    {t(`theme.${item.id}Description`)}
                  </p>
                </div>
              </div>

              {isSelected && (
                <Check size={20} className="text-[#a88645]" />
              )}
            </button>
          )
        })}
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg bg-[#10202d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1b3548]"
      >
        <Save size={17} />
        {t('settings.save')}
      </button>

      {message && (
        <p role="status" className="text-sm text-green-600">
          {message}
        </p>
      )}
    </form>
  )
}
