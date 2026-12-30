import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Globe, Check, Save } from 'lucide-react'

const languages = [
  {
    code: 'fr',
    name: 'Français',
    description: 'Utiliser IRIS en français.',
  },
  {
    code: 'en',
    name: 'English',
    description: 'Use IRIS in English.',
  },
]

export default function LanguageForm() {
  const { t, i18n } = useTranslation()

  const [language, setLanguage] = useState(i18n.language)

  const [message, setMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      await i18n.changeLanguage(language)

      localStorage.setItem('iris_language', language)

      document.documentElement.lang = language

      setMessage(t('language.saved'))
    } catch {
      setMessage('Unable to save your language preference.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Globe size={20} className="text-[#a88645]" />

          <h3 className="font-semibold text-[#10202d]">
            {t('language.title')}
          </h3>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          {t('language.description')}
        </p>
      </div>

      <div className="space-y-3">
        {languages.map((item) => (
          <label
            key={item.code}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
              language === item.code
                ? 'border-[#c7a667] bg-[#c7a667]/5'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="language"
                value={item.code}
                checked={language === item.code}
                onChange={() => {
                  setLanguage(item.code)
                  setMessage('')
                }}
                className="h-4 w-4 accent-[#a88645]"
              />

              <div>
                <p className="font-medium text-[#10202d]">
                  {item.name}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {item.description}
                </p>
              </div>
            </div>

            {language === item.code && (
              <Check size={20} className="text-[#a88645]" />
            )}
          </label>
        ))}
      </div>

      {message && (
        <p role="status" className="text-sm text-green-700">
          {message}
        </p>
      )}

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg bg-[#10202d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1b3548]"
      >
        <Save size={17} />
        {t('settings.save')}
      </button>
    </form>
  )
}