import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import {
  Award,
  BarChart3,
  BookHeart,
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Flame,
  Heart,
  Home,
  MessageCircleQuestion,
  LogOut,
  Monitor,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Settings,
  SmilePlus,
  Sun,
  TrendingUp,
  Trophy,
  UserRound,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { usePageMeta } from '../lib/seo'
import { useAuth } from '../lib/auth'
import { useMyAvatar, usePartners, useProgress } from '../lib/queries'
import { dexOrder } from '../lib/dex'
import { play, setSoundEnabled, useSoundEnabled } from '../lib/feedback'
import { SealCelebration } from '../features/seals/SealCelebration'
import { getThemePreference, setThemePreference } from '../lib/theme'
import type { ThemePreference } from '../lib/theme'
import { useIsDesktop, useIsWide } from '../lib/hooks/useMediaQuery'
import { useStoredFlag } from '../lib/hooks/useStoredFlag'
import { Avatar } from '../components/ui/Avatar'
import { Sheet } from '../components/ui/Sheet'
import { ContextPanel } from './ContextPanel'
import { ShellContext } from './shellContext'

/** Browser-tab title per section; everything behind login stays out of search indexes. */
const SECTION_TITLES: [prefix: string, key: string][] = [
  ['/dashboard', 'nav.dashboard'],
  ['/partners', 'dex.nav'],
  ['/question', 'question.nav'],
  ['/seals', 'seal.nav'],
  ['/calendar', 'nav.calendar'],
  ['/check-in', 'nav.checkin'],
  ['/stats', 'nav.stats'],
  ['/trends', 'nav.trends'],
  ['/leaderboard', 'nav.leaderboard'],
  ['/history', 'nav.history'],
  ['/settings', 'nav.settings'],
  ['/privacy', 'privacy.title'],
]

const INSIGHT_PATHS = ['/seals', '/trends', '/stats', '/leaderboard', '/history']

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
      onClick={() => play('key')}
      className={({ isActive }) =>
        `group relative flex h-10 items-center gap-3 rounded-[9px] text-[14px] font-medium transition-colors duration-150 ${
          collapsed ? 'w-10 justify-center' : 'px-3'
        } ${isActive ? 'text-ink' : 'text-shell-ink hover:bg-black/15'}`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="sidebar-active"
              className="absolute inset-0 rounded-[9px] bg-surface shadow-[0_3px_0_rgb(0_0_0/0.28)]"
              transition={{ type: 'spring', stiffness: 520, damping: 40 }}
            />
          )}
          <Icon
            size={18}
            strokeWidth={2}
            aria-hidden="true"
            className={`relative shrink-0 ${isActive ? 'text-accent' : 'text-shell-ink-2'}`}
          />
          {!collapsed && <span className="relative truncate">{item.label}</span>}
          {collapsed && (
            <span
              role="tooltip"
              className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-md bg-bezel px-2.5 py-1.5 text-[12px] font-medium text-white opacity-0 transition-[opacity,transform] duration-150 -translate-x-1 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            >
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

/** Status light: lit when today's check-in is done, breathing while it waits. */
function StatusLens({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { t } = useTranslation()
  const { data } = useProgress()
  const done = !!data?.checkedInToday
  const label = data
    ? `${done ? t('dex.lensDone') : t('dex.lensPending')} ${t('dex.streak', { count: data.currentStreak })}`
    : t('nav.checkin')
  return (
    <Link
      to="/check-in"
      aria-label={label}
      title={label}
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-bezel shadow-[0_1px_0_rgb(255_255_255/0.25)] ${size === 'md' ? 'h-12 w-12' : 'h-10 w-10'}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-[5px] rounded-full ${done ? 'bg-lens' : 'animate-soft-pulse bg-[#ffb14a]'}`}
      />
      <Heart
        aria-hidden="true"
        size={size === 'md' ? 18 : 15}
        className="relative fill-current text-[#24161c]"
      />
    </Link>
  )
}

function StreakReadout() {
  const { t } = useTranslation()
  const { data } = useProgress()
  if (!data) return null
  return (
    <Link
      to="/seals"
      className="inline-flex h-10 items-center gap-2 rounded-[9px] border border-border-strong bg-surface px-3 font-mono text-[13px] font-semibold text-ink hover:bg-surface-2"
    >
      <Flame size={16} className={data.currentStreak > 0 ? 'fill-current text-peach' : 'text-ink-3'} aria-hidden="true" />
      {t('dex.streak', { count: data.currentStreak })}
    </Link>
  )
}

/** Speaker grille that doubles as the sound switch. */
function Speaker() {
  const { t } = useTranslation()
  const on = useSoundEnabled()
  const label = on ? t('dex.soundOff') : t('dex.soundOn')
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={() => setSoundEnabled(!on)}
      className="key flex h-10 items-center gap-2 rounded-[9px] px-3"
    >
      {on ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
      <span aria-hidden="true" className="flex gap-[3px]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-4 w-[3px] rounded-full ${on ? 'bg-lens' : 'bg-black/40'}`} />
        ))}
      </span>
    </button>
  )
}

/** Up / down walk the sections; left / right turn entries while one is open. */
function DPad({ paths }: { paths: string[] }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { data: partners } = usePartners()
  const at = paths.findIndex((p) => pathname === p || pathname.startsWith(`${p}/`))
  const entries = dexOrder(partners ?? [])
  const entry = entries.findIndex((p) => pathname === `/partners/${p.id}`)
  const go = (to: string) => {
    play('key')
    navigate(to)
  }
  const section = (delta: number) => go(paths[(Math.max(at, 0) + delta + paths.length) % paths.length])
  const canTurn = entry >= 0 && entries.length > 1
  const turn = (delta: number) => go(`/partners/${entries[(entry + delta + entries.length) % entries.length].id}`)
  const arm = 'key flex h-9 w-9 items-center justify-center disabled:opacity-45'
  return (
    <div role="group" aria-label={t('dex.pad')} className="grid grid-cols-3">
      <span />
      <button type="button" onClick={() => section(-1)} aria-label={t('dex.prevSection')} className={`${arm} rounded-t-[9px]`}>
        <ChevronUp size={17} />
      </button>
      <span />
      <button type="button" disabled={!canTurn} onClick={() => turn(-1)} aria-label={t('dex.prevEntry')} className={`${arm} rounded-l-[9px]`}>
        <ChevronLeft size={17} />
      </button>
      <button type="button" onClick={() => go('/partners')} aria-label={t('dex.openDex')} className={arm}>
        <span aria-hidden="true" className="h-3 w-3 rounded-full bg-black/35" />
      </button>
      <button type="button" disabled={!canTurn} onClick={() => turn(1)} aria-label={t('dex.nextEntry')} className={`${arm} rounded-r-[9px]`}>
        <ChevronRight size={17} />
      </button>
      <span />
      <button type="button" onClick={() => section(1)} aria-label={t('dex.nextSection')} className={`${arm} rounded-b-[9px]`}>
        <ChevronDown size={17} />
      </button>
      <span />
    </div>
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
      className={`inline-flex rounded-[9px] bg-black/25 p-0.5 ${vertical ? 'flex-col' : ''}`}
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
          className={`flex h-8 w-8 items-center justify-center rounded-[7px] transition-colors ${
            theme === option.value ? 'bg-surface text-ink' : 'text-shell-ink-2 hover:text-shell-ink'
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
        { to: '/partners', icon: BookHeart, label: t('dex.nav') },
        { to: '/calendar', icon: CalendarDays, label: t('nav.calendar') },
        { to: '/check-in', icon: SmilePlus, label: t('nav.checkin') },
        { to: '/question', icon: MessageCircleQuestion, label: t('question.nav') },
      ],
    },
    {
      label: t('nav.groupInsights'),
      items: [
        { to: '/seals', icon: Award, label: t('seal.nav') },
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
      className={`shell fixed inset-y-0 left-0 z-40 hidden flex-col py-4 md:flex ${overlay ? 'shadow-overlay' : ''}`}
    >
      <div className={`mb-5 flex items-center gap-3 ${collapsed ? 'justify-center' : 'px-4'}`}>
        <StatusLens />
        {!collapsed && (
          <Link to="/dashboard" className="min-w-0 font-display text-[17px] font-bold leading-[1.05]">
            Couples
            <br />
            Tracker
          </Link>
        )}
      </div>

      <nav
        aria-label={t('ui.nav.main')}
        className={`no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-2 ${collapsed ? 'items-center px-0' : 'px-3'}`}
      >
        {groups.map((group) => (
          <div key={group.label} className={collapsed ? 'flex flex-col items-center' : ''}>
            {collapsed ? (
              <div aria-hidden="true" className="mb-2 h-px w-6 bg-black/25" />
            ) : (
              <p className="eyebrow mb-1 px-3 !text-shell-ink-2">{group.label}</p>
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
          <div className="flex items-end justify-between px-1">
            <div className="hidden [@media(min-height:840px)]:block">
              <DPad paths={groups.flatMap((g) => g.items.map((i) => i.to))} />
            </div>
            <div className="flex flex-col items-end gap-3 [@media(max-height:839px)]:w-full [@media(max-height:839px)]:flex-row [@media(max-height:839px)]:justify-between">
              <Speaker />
              <ThemeSwitch />
            </div>
          </div>
        )}
        {user && (
          <div
            className={`flex items-center gap-2.5 rounded-[11px] bg-black/20 ${
              collapsed ? 'flex-col p-1.5' : 'p-2'
            }`}
          >
            <Link to="/settings" aria-label={t('nav.profile')} className="rounded-full">
              <Avatar emoji={user.avatarEmoji} name={user.displayName} size="sm" imageUrl={avatarUrl} />
            </Link>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-shell-ink">{user.displayName}</p>
                <p className="truncate text-[11.5px] text-shell-ink-2">@{user.username}</p>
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
              className="flex h-8 w-8 items-center justify-center rounded-[7px] text-shell-ink-2 transition-colors hover:bg-black/20 hover:text-shell-ink"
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
          className={`flex h-9 items-center gap-2 rounded-[9px] text-[12.5px] font-medium text-shell-ink-2 transition-colors hover:bg-black/15 hover:text-shell-ink ${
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
            className="flex min-h-14 items-center gap-3 rounded-[10px] px-2 py-2 transition-colors hover:bg-surface-2"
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
        className="inline-flex h-10 items-center gap-2 rounded-[9px] bg-accent pl-3 pr-4 text-[13.5px] font-semibold text-on-accent shadow-[0_3px_0_color-mix(in_srgb,var(--accent)_62%,black)] transition-[filter,transform] duration-100 hover:brightness-110 active:translate-y-[2px]"
      >
        <Plus size={16} aria-hidden="true" />
        {t('ui.quick.add')}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="absolute right-0 top-12 z-50 w-80 origin-top-right rounded-[10px] border border-border bg-surface p-2 shadow-overlay"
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
      onClick={() => play('key')}
      className="relative flex min-w-0 flex-1 flex-col items-center gap-0.5 pb-1.5 pt-2.5"
    >
      <span className="relative flex h-8 w-12 items-center justify-center">
        {active && (
          <motion.span
            layoutId="tab-active"
            className="absolute inset-0 rounded-[9px] bg-surface shadow-[0_2px_0_rgb(0_0_0/0.3)]"
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
          />
        )}
        <Icon
          size={20}
          strokeWidth={2}
          aria-hidden="true"
          className={`relative ${active ? 'text-accent' : 'text-shell-ink-2'}`}
        />
      </span>
      <span className="max-w-full truncate text-[11px] font-semibold text-shell-ink">{item.label}</span>
    </Link>
  )
}

/** The big key in the middle of the bar opens the dex. */
function DexKey({ active }: { active: boolean }) {
  const { t } = useTranslation()
  return (
    <Link
      to="/partners"
      aria-current={active ? 'page' : undefined}
      onClick={() => play('key')}
      className="relative flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5 pb-1.5"
    >
      <span className="absolute -top-5 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-bezel shadow-[0_2px_0_rgb(255_255_255/0.18)]">
        <span
          className={`flex h-[46px] w-[46px] items-center justify-center rounded-full transition-colors ${active ? 'bg-lens text-[#12382f]' : 'bg-surface text-accent'}`}
        >
          <BookHeart size={23} strokeWidth={2.1} aria-hidden="true" />
        </span>
      </span>
      <span className="text-[11px] font-semibold text-shell-ink">{t('dex.nav')}</span>
    </Link>
  )
}

function MobileChrome() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { data: progress } = useProgress()
  const [quickOpen, setQuickOpen] = useState(false)

  const left: (NavItem & { match: (p: string) => boolean })[] = [
    { to: '/dashboard', icon: Home, label: t('nav.dashboard'), match: (p) => ['/dashboard', '/check-in', '/question'].some((x) => p.startsWith(x)) },
    { to: '/calendar', icon: CalendarDays, label: t('nav.calendar'), match: (p) => p.startsWith('/calendar') },
  ]
  const right: typeof left = [
    { to: '/seals', icon: Award, label: t('seal.nav'), match: (p) => INSIGHT_PATHS.some((x) => p.startsWith(x)) },
    { to: '/settings', icon: UserRound, label: t('nav.profile'), match: (p) => p.startsWith('/settings') || p.startsWith('/privacy') },
  ]

  return (
    <>
      <header className="sticky top-0 z-30 md:hidden">
        <div className="shell pt-safe">
          <div className="flex h-[60px] items-center gap-3 px-3.5">
            <StatusLens size="sm" />
            <Link to="/dashboard" className="min-w-0 flex-1 truncate font-display text-[17px] font-bold">
              Couples Tracker
            </Link>
            {progress && (
              <Link
                to="/seals"
                aria-label={t('dex.streak', { count: progress.currentStreak })}
                className="key flex h-10 items-center gap-1.5 rounded-[9px] px-2.5 font-mono text-[14px] font-semibold"
              >
                <Flame size={16} className={progress.currentStreak > 0 ? 'fill-current text-[#ffb14a]' : ''} aria-hidden="true" />
                {progress.currentStreak}
              </Link>
            )}
            {!pathname.startsWith('/calendar') && (
              <button
                type="button"
                aria-label={t('ui.quick.add')}
                onClick={() => setQuickOpen(true)}
                className="key flex h-10 w-10 items-center justify-center rounded-[9px]"
              >
                <Plus size={20} />
              </button>
            )}
          </div>
        </div>
        {/* The screen's top lip: content scrolls under a rounded lip. */}
        <div aria-hidden="true" className="pointer-events-none h-4 bg-shell">
          <div className="h-full rounded-t-[16px] bg-bg shadow-[inset_0_3px_0_var(--bezel)]" />
        </div>
      </header>

      <nav aria-label={t('ui.nav.main')} className="shell pb-safe fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-bezel md:hidden">
        <div className="mx-auto flex max-w-md px-1">
          {left.map((tab) => (
            <TabLink key={tab.to} item={tab} active={tab.match(pathname)} />
          ))}
          <DexKey active={pathname.startsWith('/partners')} />
          {right.map((tab) => (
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

  const screenRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    window.scrollTo({ top: 0 })
    screenRef.current?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-[9px] bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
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

      {/* Phones scroll the page; from tablet up the device stays put and its screen scrolls. */}
      <div
        className="min-h-dvh transition-[padding] duration-300 ease-[var(--ease-out-soft)] max-md:!p-0 md:h-dvh md:bg-shell md:py-3"
        style={{ paddingLeft: railWidth, paddingRight: showPanel ? 352 : 12 }}
      >
        <div className="md:bezel md:h-full md:rounded-[10px] md:p-2.5">
        <div ref={screenRef} className="relative bg-bg md:h-full md:overflow-y-auto md:rounded-[12px]">
        <div className="sticky top-0 z-20 hidden h-16 items-center justify-end gap-2.5 border-b border-border-strong bg-bg px-6 md:flex lg:px-10">
          <div className="mr-auto">
            <StreakReadout />
          </div>
          <QuickAddMenu />
          {wide && (
            <button
              type="button"
              onClick={() => setPanelOpen(!panelOpen)}
              aria-label={panelOpen ? t('ui.panel.hide') : t('ui.panel.show')}
              title={panelOpen ? t('ui.panel.hide') : t('ui.panel.show')}
              aria-pressed={panelOpen}
              className="flex h-10 w-10 items-center justify-center rounded-[9px] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {panelOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
            </button>
          )}
        </div>

        <main id="main" className="min-w-0 pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-16">
          <div className="mx-auto w-full max-w-[1180px] px-4 pt-3 sm:px-6 md:px-8 md:pt-8 lg:px-10">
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
        </div>
      </div>

      <SealCelebration />
      {showPanel && <ContextPanel onClose={() => setPanelOpen(false)} />}
    </>
  )
}
