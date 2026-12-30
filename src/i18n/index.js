
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import fr from './translations/fr.js'
import en from './translations/en.js'

const savedLanguage = localStorage.getItem('iris_language') || 'fr'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr,
      en,
    },
    lng: savedLanguage,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n
