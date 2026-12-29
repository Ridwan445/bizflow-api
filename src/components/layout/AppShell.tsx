import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  Info,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react'
import { NAV_ITEMS, PAGE_META, SECTIONS } from '../../config/navigation'
import { useAuth } from '../../lib/auth'
import { cn } from '../../lib/format'
import { notifications as seedNotifications } from '../../data/analytics'
import { Avatar } from '../ui/Avatar'
import { Logo } from '../brand/Logo'
import { Popover } from '../ui/Popover'

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    onNavigate?.()
    signOut()
    navigate('/login')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link to="/dashboard" onClick={onNavigate} aria-label="BizFlow home">
          <Logo size={32} />
        </Link>
      </div>

      <div className="mx-4 mb-4 flex items-center gap-2.5 rounded-lg border border-line bg-canvas/70 px-3 py-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-50 text-brand">
          <Building2 className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-ink">{user?.businessName}</p>
          <p className="text-[11px] text-ink-muted">Business workspace</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {SECTIONS.map((section) => (
          <div key={section} className="mb-5 last:mb-0">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
              {section}
            </p>
            <ul className="space-y-0.5">
              {NAV_ITEMS.filter((item) => item.section === section).map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      end={item.to === '/dashboard'}
                      className={({ isActive }) =>
                        cn(
                          'relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                          isActive
                            ? 'bg-brand-50 text-brand-700'
                            : 'text-ink-muted hover:bg-canvas hover:text-ink',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive ? (
                            <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-brand" />
                          ) : null}
                          <Icon className={cn('h-[17px] w-[17px]', isActive ? 'text-brand' : 'text-ink-faint')} />
                          {item.label}
                        </>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line p-3">
        <div className="mb-2 flex items-start gap-2 rounded-lg bg-canvas/70 px-3 py-2.5 text-[11px] leading-relaxed text-ink-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
          <span>Sample data. No live backend is connected in this demo.</span>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg px-1 py-1">
          <Avatar name={user?.name ?? 'BizFlow User'} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">{user?.name}</p>
            <p className="text-[11px] capitalize text-ink-muted">{user?.role.toLowerCase()}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            className="rounded-md p-1.5 text-ink-faint transition hover:bg-canvas hover:text-danger"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function AppShell() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifications, setNotifications] = useState(seedNotifications)

  const meta = PAGE_META[location.pathname] ?? { title: 'BizFlow', subtitle: '' }
  const unread = notifications.filter((item) => item.unread).length
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  useEffect(() => {
    setMobileOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full w-72 animate-slide-up border-r border-line bg-surface shadow-pop">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-md p-1.5 text-ink-faint hover:bg-canvas hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur lg:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="rounded-md p-2 text-ink-muted transition hover:bg-canvas hover:text-ink lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{meta.title}</p>
            <p className="hidden truncate text-[11px] text-ink-muted sm:block">{meta.subtitle}</p>
          </div>

          <div className="hidden items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-xs text-ink-muted md:flex">
            <CalendarDays className="h-3.5 w-3.5 text-ink-faint" />
            {today}
          </div>

          <Popover
            width="w-[340px]"
            panelClassName="p-0"
            trigger={({ open, toggle }) => (
              <button
                type="button"
                onClick={toggle}
                aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
                aria-expanded={open}
                className="relative rounded-lg border border-line p-2 text-ink-muted transition hover:bg-canvas hover:text-ink"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unread > 0 ? (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
                ) : null}
              </button>
            )}
          >
            {(close) => (
              <div>
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="text-sm font-semibold text-ink">Notifications</p>
                  <button
                    type="button"
                    onClick={() => setNotifications((items) => items.map((item) => ({ ...item, unread: false })))}
                    className="text-[11px] font-medium text-brand hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="max-h-80 overflow-y-auto">
                  {notifications.map((item) => (
                    <li key={item.id} className="border-b border-line last:border-0">
                      <div className="flex gap-3 px-4 py-3">
                        <span
                          className={cn(
                            'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                            item.tone === 'warning' && 'bg-warning',
                            item.tone === 'success' && 'bg-success',
                            item.tone === 'info' && 'bg-brand',
                          )}
                        />
                        <div className="min-w-0">
                          <p className={cn('text-[13px]', item.unread ? 'font-semibold text-ink' : 'font-medium text-ink-soft')}>
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{item.description}</p>
                          <p className="mt-1 text-[11px] text-ink-faint">{item.time}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={close}
                    className="w-full rounded-lg py-1.5 text-center text-xs font-medium text-ink-muted hover:bg-canvas hover:text-ink"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </Popover>

          <Popover
            width="w-60"
            panelClassName="p-1.5"
            trigger={({ open, toggle }) => (
              <button
                type="button"
                onClick={toggle}
                aria-label="Account menu"
                aria-expanded={open}
                className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition hover:bg-canvas"
              >
                <Avatar name={user?.name ?? 'BizFlow User'} size="md" />
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[140px] truncate text-[13px] font-semibold text-ink">{user?.name}</span>
                  <span className="block text-[11px] capitalize text-ink-muted">{user?.role.toLowerCase()}</span>
                </span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-ink-faint sm:block" />
              </button>
            )}
          >
            {(close) => (
              <div>
                <div className="border-b border-line px-2.5 pb-2.5 pt-1.5">
                  <p className="text-[13px] font-semibold text-ink">{user?.name}</p>
                  <p className="truncate text-[11px] text-ink-muted">{user?.email}</p>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      close()
                      navigate('/settings')
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-ink hover:bg-canvas"
                  >
                    <Settings className="h-4 w-4 text-ink-faint" />
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      close()
                      signOut()
                      navigate('/login')
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-danger hover:bg-danger-light"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </Popover>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 lg:px-6 lg:py-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
