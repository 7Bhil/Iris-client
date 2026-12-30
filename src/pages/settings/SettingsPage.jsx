
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  UserRound,
  LockKeyhole,
  Globe,
  Palette,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react'

import ProfileForm from '../../components/settings/ProfileForm.jsx'
import PasswordForm from '../../components/settings/PasswordForm.jsx'
import LanguageForm from '../../components/settings/LanguageForm.jsx'
import ThemeForm from '../../components/settings/ThemeForm.jsx'
import MFAForm from '../../components/settings/MFAForm.jsx'

export default function SettingsPage() {
  const { t } = useTranslation()

  const [activeSection, setActiveSection] = useState(null)

  const settingsSections = [
    {
      id: 'profile',
      title: t('settings.profile'),
      description: t('settings.profileDescription'),
      icon: UserRound,
    },
    {
      id: 'password',
      title: t('settings.password'),
      description: t('settings.passwordDescription'),
      icon: LockKeyhole,
    },
    {
      id: 'language',
      title: t('settings.language'),
      description: t('settings.languageDescription'),
      icon: Globe,
    },
    {
      id: 'theme',
      title: t('settings.appearance'),
      description: t('settings.appearanceDescription'),
      icon: Palette,
    },
    {
      id: 'mfa',
      title: t('settings.mfa'),
      description: t('settings.mfaDescription'),
      icon: ShieldCheck,
    },
  ]

  const selectedSection = settingsSections.find(
    (section) => section.id === activeSection,
  )

  return (
    <div className="mx-auto max-w-[1200px] space-y-7 p-4 text-[#10202d] sm:p-8">
      {/* En-tête */}
      <div>
        <p className="text-sm font-medium text-[#c7a667]">
          {t('settings.configuration')}
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-[#10202d] dark:text-white sm:text-3xl">
          {t('settings.title')}
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          {t('settings.subtitle')}
        </p>
      </div>

      {activeSection === null ? (
        /* Liste des paramètres */
        <div className="grid gap-4 md:grid-cols-2">
          {settingsSections.map((section) => {
            const Icon = section.icon

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className="group rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#c7a667]/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#c7a667]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#c7a667]/10 text-[#a88645]">
                      <Icon size={22} />
                    </div>

                    <div>
                      <h2 className="font-semibold">
                        {section.title}
                      </h2>

                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {section.description}
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    size={20}
                    className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#a88645]"
                  />
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        /* Contenu de la rubrique */
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#a88645]"
          >
            <ArrowLeft size={18} />
            {t('settings.back')}
          </button>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-3 border-b border-gray-100 pb-5">
              {selectedSection && (
                <>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c7a667]/10 text-[#a88645]">
                    <selectedSection.icon size={21} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      {selectedSection.title}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedSection.description}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Profil utilisateur */}
            {activeSection === 'profile' && <ProfileForm />}

            {/* Mot de passe */}
            {activeSection === 'password' && <PasswordForm />}

            {/* Langue */}
            {activeSection === 'language' && <LanguageForm />}

            {/* Apparence */}
            {activeSection === 'theme' && <ThemeForm />}

            {/* Authentification à deux facteurs */}
            {activeSection === 'mfa' && <MFAForm />}

          </div>
        </div>
      )}
    </div>
  )
}
