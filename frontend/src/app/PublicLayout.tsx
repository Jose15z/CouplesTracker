import { Link, Outlet } from 'react-router-dom'
import { LanguageToggle } from '../features/settings/LanguageToggle'
import { Logo } from '../components/ui/Logo'

/** Wordmark + language switch shared by the pages anyone can open logged out. */
export function PublicHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pb-4 pt-[max(16px,env(safe-area-inset-top))] md:px-8">
      <Link to="/" aria-label="Couples Tracker">
        <Logo />
      </Link>
      <LanguageToggle />
    </header>
  )
}

export function PublicLayout() {
  return (
    <div className="min-h-dvh">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-4 md:px-8">
        <Outlet />
      </main>
    </div>
  )
}
