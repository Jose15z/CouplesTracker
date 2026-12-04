import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import {
  BarChart3,
  CalendarDays,
  CalendarPlus,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Flame,
  Heart,
  Home,
  LogOut,
  Monitor,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Settings,
  SmilePlus,
  Sparkles,
  Sun,
  TrendingUp,
  Trophy,
  UserRound,
} from 'lucide-react'
import { usePageMeta } from '../lib/seo'
import { useAuth } from '../lib/auth'
import { useMyAvatar } from '../lib/queries'
import { getThemePreference, setThemePreference } from '../lib/theme'
import type { ThemePreference } from '../lib/theme'
import { useIsDesktop, useIsWide } from '../lib/hooks/useMediaQuery'
import { useStoredFlag } from '../lib/hooks/useStoredFlag'
import { Avatar } from '../components/ui/Avatar'
import { Logo, LogoMark } from '../components/ui/Logo'
import { Sheet } from '../components/ui/Sheet'
import { ContextPanel } from './ContextPanel'
import { ShellContext } from './shellContext'

/** Browser-tab title per section; everything behind login stays out of search indexes. */
const SECTION_TITLES: [prefix: string, key: string][] = [
  ['/dashboard', 'nav.dashboard'],
  ['/partners', 'nav.partners'],
  ['/calendar', 'nav.calendar'],
  ['/check-in', 'nav.checkin'],
  ['/stats', 'nav.stats'],
  ['/trends', 'nav.trends'],
  ['/leaderboard', 'nav.leaderboard'],
  ['/history', 'nav.history'],
  ['/settings', 'nav.settings'],
  ['/privacy', 'privacy.title'],
]

const INSIGHT_PATHS = ['/trends', '/stats', '/leaderboard', '/history']

function useSectionTitle() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const section = SECTION_TITLES.find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
  usePageMeta({ title: section ? `${t(section[1])} · Couples Tracker` : 'Couples Tracker' })
}

interface NavItem {
  to: string
  icon: typeof Home
  label: string
}

/* ---------------------------------------------------------------- sidebar */

function SideLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `group relative flex h-10 items-center gap-3 rounded-[12px] text-[13.5px] font-medium transition-colors duration-200 ${
          collapsed ? 'w-10 justify-center' : 'px-3'
        } ${isActive ? 'text-ink' : 'text-ink-2 hover:bg-surface-2/70 hover:text-ink'}`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="sidebar-active"
              className="absolute inset-0 rounded-[12px] border border-border bg-surface shadow-card"
              transition={{ type: 'spring', stiffness: 480, damping: 38 }}
            />
          )}
          <Icon
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
            className={`relative shrink-0 transition-colors ${isActive ? 'text-accent' : 'text-ink-3 group-hover:text-ink-2'}`}
          />
          {!collapsed && <span className="relative truncate">{item.label}</span>}
          {collapsed && (
            <span
              role="tooltip"
              className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[12px] font-medium text-bg opacity-0 shadow-raised transition-[opacity,transform] duration-150 -translate-x-1 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            >
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

/** Sun / moon / system, persisted like the Settings page control. */
function ThemeSwitch({ vertical = false }: { vertical?: boolean }) {
  const { t } = useTranslation()
  const [theme, setTheme] = useState<ThemePreference>(getThemePreference())
  const options: { value: ThemePreference; icon: ReactNode; label: string }[] = [
    { value: 'light', icon: <Sun size={14} />, label: t('settings.themeLight') },
    { value: 'dark', icon: <Moon size={14} />, label: t('settings.themeDark') },
    { value: 'system', icon: <Monitor size={14} />, label: t('settings.themeSystem') },
  ]
  return (
    <div
      role="radiogroup"
      aria-label={t('settings.theme')}
      className={`inline-flex rounded-full border border-border bg-surface-2 p-0.5 ${vertical ? 'flex-col' : ''}`}
    >
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          role="radio"
          aria-checked={theme === option.value}
          title={option.label}
          aria-label={option.label}
          onClick={() => {
            setTheme(option.value)
            setThemePreference(option.value)
          }}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
            theme === option.value ? 'bg-surface text-ink shadow-card' : 'text-ink-3 hover:text-ink'
          }`}
        >
          {option.icon}
        </button>
      ))}
    </div>
  )
}

function Sidebar({
  collapsed,
  onToggle,
  overlay,
}: {
  collapsed: boolean
  onToggle: () => void
  overlay: boolean
}) {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const { data: avatarUrl } = useMyAvatar(!!user?.hasAvatar)
  const navigate = useNavigate()

  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: t('nav.groupMain'),
      items: [
        { to: '/dashboard', icon: Home, label: t('nav.dashboard') },
        { to: '/partners', icon: Heart, label: t('nav.partners') },
        { to: '/calendar', icon: CalendarDays, label: t('nav.calendar') },
        { to: '/check-in', icon: SmilePlus, label: t('nav.checkin') },
      ],
    },
    {
      label: t('nav.groupInsights'),
      items: [
        { to: '/trends', icon: TrendingUp, label: t('nav.trends') },
        { to: '/stats', icon: BarChart3, label: t('nav.stats') },
        { to: '/leaderboard', icon: Trophy, label: t('nav.leaderboard') },
        { to: '/history', icon: Clock, label: t('nav.history') },
      ],
    },
    {
      label: t('nav.groupAccount'),
      items: [{ to: '/settings', icon: Settings, label: t('nav.settings') }],
    },
  ]

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 256 }}
      transition={{ type: 'spring', stiffness: 380, damping: 40 }}
      className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border bg-bg py-4 md:flex ${
        overlay ? 'shadow-overlay' : ''
      }`}
    >
      <div className={`mb-6 flex items-center ${collapsed ? 'justify-center' : 'px-5'}`}>
        <Link to="/dashboard" aria-label="Couples Tracker">
          {collapsed ? <LogoMark size={32} /> : <Logo />}
        </Link>
      </div>

      <nav
        aria-label={t('ui.nav.main')}
        className={`no-scrollbar flex flex-1 flex-col gap-6 overflow-y-auto ${collapsed ? 'items-center px-0' : 'px-3'}`}
      >
        {groups.map((group) => (
          <div key={group.label} className={collapsed ? 'flex flex-col items-center' : ''}>
            {collapsed ? (
              <div aria-hidden="true" className="mb-2 h-px w-6 bg-border" />
            ) : (
              <p className="eyebrow mb-2 px-3">{group.label}</p>
            )}
            <div className="flex flex-col gap-1">
              {group.items.map((item) => (
                <SideLink key={item.to} item={item} collapsed={collapsed} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className={`mt-4 space-y-3 ${collapsed ? 'flex flex-col items-center px-0' : 'px-3'}`}>
        {!collapsed && (
          <div className="flex items-center justify-between px-2">
            <span className="eyebrow">{t('settings.theme')}</span>
            <ThemeSwitch />
          </div>
        )}
        {user && (
          <div
            className={`flex items-center gap-2.5 rounded-[16px] border border-border bg-surface shadow-card ${
              collapsed ? 'flex-col p-1.5' : 'p-2'
            }`}
          >
            <Link to="/settings" aria-label={t('nav.profile')} className="rounded-full">
              <Avatar emoji={user.avatarEmoji} name={user.displayName} size="sm" imageUrl={avatarUrl} />
            </Link>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-ink">{user.displayName}</p>
                <p className="truncate text-[11.5px] text-ink-3">@{user.username}</p>
              </div>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout()
                navigate('/login')
              }}
              title={t('nav.logout')}
              aria-label={t('nav.logout')}
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <LogOut size={15} />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? t('ui.nav.expand') : t('ui.nav.collapse')}
          title={collapsed ? t('ui.nav.expand') : t('ui.nav.collapse')}
          className={`flex h-9 items-center gap-2 rounded-[12px] text-[12.5px] font-medium text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink ${
            collapsed ? 'w-10 justify-center' : 'w-full px-3'
          }`}
        >
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          {!collapsed && t('ui.nav.collapse')}
        </button>
      </div>
    </motion.aside>
  )
}

/* ---------------------------------------------------------- quick actions */

function QuickActionList({ onPick }: { onPick: () => void }) {
  const { t } = useTranslation()
  const items = [
    { to: '/check-in', icon: SmilePlus, label: t('nav.checkin'), hint: t('ui.quick.checkinHint'), tone: 'bg-accent-soft text-accent' },
    { to: '/calendar?new=plan', icon: CalendarPlus, label: t('agenda.schedulePlan'), hint: t('ui.quick.planHint'), tone: 'bg-lavender-soft text-lavender' },
    { to: '/calendar?new=encounter', icon: Flame, label: t('agenda.logEncounter'), hint: t('ui.quick.encounterHint'), tone: 'bg-peach-soft text-peach' },
    { to: '/partners?new=1', icon: Heart, label: t('partner.add'), hint: t('ui.quick.partnerHint'), tone: 'bg-plum-soft text-plum' },
  ]
  return (
    <ul className="space-y-1.5">
      {items.map(({ to, icon: Icon, label, hint, tone }) => (
        <li key={to}>
          <Link
            to={to}
            onClick={onPick}
            className="flex min-h-14 items-center gap-3 rounded-[16px] px-2 py-2 transition-colors hover:bg-surface-2"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${tone}`}>
              <Icon size={18} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[14.5px] font-medium text-ink">{label}</span>
              <span className="block text-[12.5px] text-ink-3">{hint}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Desktop popover from the top bar. */
function QuickAddMenu() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-accent pl-3 pr-4 text-[13.5px] font-medium text-on-accent shadow-[0_6px_16px_-8px_var(--accent)] transition-[background-color,transform] hover:bg-accent-strong active:scale-[0.97]"
      >
        <Plus size={16} aria-hidden="true" />
        {t('ui.quick.add')}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="absolute right-0 top-12 z-50 w-80 origin-top-right rounded-[20px] border border-border bg-surface p-2 shadow-overlay"
        >
          <QuickActionList onPick={() => setOpen(false)} />
        </motion.div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------- mobile bar */

function TabLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className="relative flex min-w-0 flex-1 flex-col items-center gap-1 pb-1.5 pt-2"
    >
      <span className="relative flex h-8 w-14 items-center justify-center">
        {active && (
          <motion.span
            layoutId="tab-active"
            className="absolute inset-0 rounded-full bg-accent-soft"
            transition={{ type: 'spring', stiffness: 520, damping: 36 }}
          />
        )}
        <Icon
          size={21}
          strokeWidth={active ? 2.1 : 1.8}
          aria-hidden="true"
          className={`relative transition-colors ${active ? 'text-accent' : 'text-ink-3'}`}
        />
      </span>
      <span className={`truncate text-[10.5px] font-semibold tracking-wide ${active ? 'text-ink' : 'text-ink-3'}`}>
        {item.label}
      </span>
    </Link>
  )
}

function MobileChrome() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const [quickOpen, setQuickOpen] = useState(false)

  const tabs: (NavItem & { match: (p: string) => boolean })[] = [
    { to: '/dashboard', icon: Home, label: t('nav.dashboard'), match: (p) => p.startsWith('/dashboard') || p.startsWith('/check-in') },
    { to: '/calendar', icon: CalendarDays, label: t('nav.calendar'), match: (p) => p.startsWith('/calendar') },
    { to: '/partners', icon: Heart, label: t('ui.nav.partnerTab'), match: (p) => p.startsWith('/partners') },
    { to: '/trends', icon: Sparkles, label: t('ui.nav.insights'), match: (p) => INSIGHT_PATHS.some((x) => p.startsWith(x)) },
    { to: '/settings', icon: UserRound, label: t('nav.profile'), match: (p) => p.startsWith('/settings') || p.startsWith('/privacy') },
  ]

  return (
    <>
      <header className="glass pt-safe sticky top-0 z-30 border-b border-border md:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link to="/dashboard" aria-label="Couples Tracker">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <Link
              to="/check-in"
              aria-label={t('nav.checkin')}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-2"
            >
              <SmilePlus size={21} strokeWidth={1.8} />
            </Link>
            {!pathname.startsWith('/calendar') && (
            <button
              type="button"
              aria-label={t('ui.quick.add')}
              onClick={() => setQuickOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_6px_16px_-8px_var(--accent)] active:scale-95"
            >
              <Plus size={20} />
            </button>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label={t('ui.nav.main')}
        className="glass pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border md:hidden"
      >
        <div className="mx-auto flex max-w-md px-1">
          {tabs.map((tab) => (
            <TabLink key={tab.to} item={tab} active={tab.match(pathname)} />
          ))}
        </div>
      </nav>

      <Sheet open={quickOpen} onClose={() => setQuickOpen(false)} title={t('ui.quick.title')}>
        <QuickActionList onPick={() => setQuickOpen(false)} />
      </Sheet>
    </>
  )
}

/* ------------------------------------------------------------------ shell */

export function AppShell() {
  const { t } = useTranslation()
  useSectionTitle()
  const outlet = useOutlet()
  const { pathname } = useLocation()
  const desktop = useIsDesktop()
  const wide = useIsWide()
  const [storedCollapsed, setStoredCollapsed] = useStoredFlag('ct.sidebarCollapsed', false)
  // The tablet drawer belongs to the page it was opened on: navigating closes it.
  const [tabletOpenOn, setTabletOpenOn] = useState<string | null>(null)
  const tabletOpen = tabletOpenOn === pathname
  const setTabletOpen = (open: boolean) => setTabletOpenOn(open ? pathname : null)
  const [panelOpen, setPanelOpen] = useStoredFlag('ct.contextPanel', true)

  // Tablet: a rail that opens over the content. Desktop: a persisted choice.
  const collapsed = desktop ? storedCollapsed : !tabletOpen
  const railWidth = desktop && !storedCollapsed ? 256 : 76
  const showPanel = wide && panelOpen

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t('ui.skip')}
      </a>

      <Sidebar
        collapsed={collapsed}
        overlay={!desktop && tabletOpen}
        onToggle={() => (desktop ? setStoredCollapsed(!storedCollapsed) : setTabletOpen(!tabletOpen))}
      />
      {!desktop && tabletOpen && (
        <div
          aria-hidden="true"
          onClick={() => setTabletOpen(false)}
          className="fixed inset-0 z-30 hidden bg-black/20 md:block"
        />
      )}

      <MobileChrome />

      <div
        className="min-h-dvh transition-[padding] duration-300 ease-[var(--ease-out-soft)] max-md:!pl-0 max-md:!pr-0"
        style={{ paddingLeft: railWidth, paddingRight: showPanel ? 340 : 0 }}
      >
        {/* Desktop / tablet top bar */}
        <div className="sticky top-0 z-20 hidden h-16 items-center justify-end gap-2 border-b border-border bg-bg/80 px-6 backdrop-blur-md md:flex lg:px-10">
          <QuickAddMenu />
          {wide && (
            <button
              type="button"
              onClick={() => setPanelOpen(!panelOpen)}
              aria-label={panelOpen ? t('ui.panel.hide') : t('ui.panel.show')}
              title={panelOpen ? t('ui.panel.hide') : t('ui.panel.show')}
              aria-pressed={panelOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {panelOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
            </button>
          )}
        </div>

        <main id="main" className="min-w-0 pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-16">
          <div className="mx-auto w-full max-w-[1180px] px-4 pt-5 sm:px-6 md:px-8 md:pt-8 lg:px-10">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <ShellContext.Provider value={{ panelVisible: showPanel }}>{outlet}</ShellContext.Provider>
            </motion.div>
          </div>
        </main>
      </div>

      {showPanel && <ContextPanel onClose={() => setPanelOpen(false)} />}
    </>
  )
}
