import { useTranslation } from 'react-i18next'
import { setLanguage } from '../../i18n'
import { useAuth } from '../../lib/auth'
import { useUpdateProfile } from '../../lib/queries'

/** ES / EN switch. Persists to the profile when logged in. */
export function LanguageToggle() {
  const { i18n, t } = useTranslation()
  const { user, refreshUser } = useAuth()
  const updateProfile = useUpdateProfile()
  const current = i18n.language?.startsWith('en') ? 'en' : 'es'

  const change = (lang: 'es' | 'en') => {
    if (lang === current) return
    setLanguage(lang)
    if (user) {
      updateProfile.mutate({ preferredLanguage: lang }, { onSuccess: () => refreshUser() })
    }
  }

  return (
    <div
      role="group"
      aria-label={t('settings.language')}
      className="inline-flex rounded-[9px] border border-border bg-surface-2 p-0.5 text-[12.5px] font-semibold"
    >
      {(['es', 'en'] as const).map((lang) => (
        <button
          type="button"
          key={lang}
          onClick={() => change(lang)}
          aria-pressed={current === lang}
          className={`h-8 min-w-10 rounded-[9px] px-3 uppercase transition-colors ${
            current === lang ? 'bg-surface text-ink shadow-card' : 'text-ink-3 hover:text-ink'
          }`}
        >
          {lang}
        </button>
      ))}
    </div>
  )
}
