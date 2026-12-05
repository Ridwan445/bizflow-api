import { useState } from 'react'
import { Building2, Check, KeyRound, Lock, Save, ShieldCheck, User } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select, Textarea } from '../components/ui/Field'
import { RoleBadge } from '../components/ui/Badge'
import { useToast } from '../components/ui/Toast'
import { useAuth } from '../lib/auth'
import { PERMISSIONS } from '../data/team'
import { cn, isValidEmail } from '../lib/format'

type Tab = 'business' | 'profile' | 'password' | 'permissions'

const TABS: { value: Tab; label: string; icon: typeof Building2; description: string }[] = [
  { value: 'business', label: 'Business profile', icon: Building2, description: 'Name, contact and locale' },
  { value: 'profile', label: 'User profile', icon: User, description: 'Your personal details' },
  { value: 'password', label: 'Password', icon: Lock, description: 'Account security' },
  { value: 'permissions', label: 'Team permissions', icon: ShieldCheck, description: 'Role access levels' },
]

const ROLES = ['OWNER', 'ADMIN', 'ACCOUNTANT', 'STAFF'] as const

export default function SettingsPage() {
  const { user, updateProfile } = useAuth()
  const { toast } = useToast()
  const [tab, setTab] = useState<Tab>('business')

  const [business, setBusiness] = useState({
    name: user?.businessName ?? '',
    email: user?.businessEmail ?? '',
    phone: user?.businessPhone ?? '',
    address: user?.businessAddress ?? '',
    currency: 'NGN',
    timezone: 'Africa/Lagos',
  })
  const [businessErrors, setBusinessErrors] = useState<{ name?: string; email?: string }>({})

  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '' })
  const [profileErrors, setProfileErrors] = useState<{ name?: string; email?: string }>({})

  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })
  const [passwordErrors, setPasswordErrors] = useState<{ current?: string; next?: string; confirm?: string }>({})

  const [permissions, setPermissions] = useState(() =>
    PERMISSIONS.map((permission) => ({ label: permission.label, roles: { ...permission.roles } })),
  )

  const saveBusiness = () => {
    const errors: typeof businessErrors = {}
    if (!business.name.trim()) errors.name = 'Enter your business name.'
    if (!business.email.trim()) errors.email = 'Enter a business email address.'
    else if (!isValidEmail(business.email)) errors.email = 'Enter a valid email address.'
    setBusinessErrors(errors)
    if (Object.keys(errors).length > 0) return

    updateProfile({
      businessName: business.name.trim(),
      businessEmail: business.email.trim(),
      businessPhone: business.phone.trim(),
      businessAddress: business.address.trim(),
    })
    toast({ title: 'Business profile saved', description: 'Your business details were updated.' })
  }

  const saveProfile = () => {
    const errors: typeof profileErrors = {}
    if (!profile.name.trim()) errors.name = 'Enter your full name.'
    if (!profile.email.trim()) errors.email = 'Enter your email address.'
    else if (!isValidEmail(profile.email)) errors.email = 'Enter a valid email address.'
    setProfileErrors(errors)
    if (Object.keys(errors).length > 0) return

    updateProfile({ name: profile.name.trim(), email: profile.email.trim() })
    toast({ title: 'Profile updated', description: 'Your personal details were saved.' })
  }

  const savePassword = () => {
    const errors: typeof passwordErrors = {}
    if (!password.current) errors.current = 'Enter your current password.'
    if (password.next.length < 8) errors.next = 'Use at least 8 characters.'
    if (password.confirm !== password.next) errors.confirm = 'Passwords do not match.'
    setPasswordErrors(errors)
    if (Object.keys(errors).length > 0) return

    setPassword({ current: '', next: '', confirm: '' })
    toast({ title: 'Password updated', description: 'Demo only — no backend password store is connected.' })
  }

  const togglePermission = (rowIndex: number, role: (typeof ROLES)[number]) => {
    if (role === 'OWNER') return
    setPermissions((current) =>
      current.map((row, index) =>
        index === rowIndex ? { ...row, roles: { ...row.roles, [role]: !row.roles[role] } } : row,
      ),
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Manage your business details, personal profile and access levels." />

      <div className="grid items-start gap-4 lg:grid-cols-[250px_1fr]">
        <Card>
          <nav className="p-2" aria-label="Settings sections">
            {TABS.map((item) => {
              const Icon = item.icon
              const active = item.value === tab
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTab(item.value)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition',
                    active ? 'bg-brand-50 text-brand-700' : 'text-ink-muted hover:bg-canvas hover:text-ink',
                  )}
                >
                  <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', active ? 'text-brand' : 'text-ink-faint')} />
                  <span>
                    <span className="block text-[13px] font-medium">{item.label}</span>
                    <span className="block text-[11px] text-ink-muted">{item.description}</span>
                  </span>
                </button>
              )
            })}
          </nav>
        </Card>

        <div className="space-y-4">
          {tab === 'business' ? (
            <Card>
              <CardHeader title="Business profile" description="This information appears across your workspace." />
              <CardContent className="space-y-4">
                <Input
                  label="Business name"
                  value={business.name}
                  onChange={(event) => setBusiness((current) => ({ ...current, name: event.target.value }))}
                  error={businessErrors.name}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Business email"
                    type="email"
                    value={business.email}
                    onChange={(event) => setBusiness((current) => ({ ...current, email: event.target.value }))}
                    error={businessErrors.email}
                  />
                  <Input
                    label="Phone number"
                    value={business.phone}
                    onChange={(event) => setBusiness((current) => ({ ...current, phone: event.target.value }))}
                  />
                </div>
                <Textarea
                  label="Business address"
                  value={business.address}
                  onChange={(event) => setBusiness((current) => ({ ...current, address: event.target.value }))}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Currency"
                    value={business.currency}
                    onChange={(event) => setBusiness((current) => ({ ...current, currency: event.target.value }))}
                  >
                    <option value="NGN">Nigerian Naira (₦)</option>
                    <option value="USD">US Dollar ($)</option>
                    <option value="GBP">Pound Sterling (£)</option>
                  </Select>
                  <Select
                    label="Timezone"
                    value={business.timezone}
                    onChange={(event) => setBusiness((current) => ({ ...current, timezone: event.target.value }))}
                  >
                    <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                    <option value="Africa/Abidjan">Africa/Abidjan (GMT)</option>
                    <option value="Africa/Johannesburg">Africa/Johannesburg</option>
                    <option value="Europe/London">Europe/London</option>
                  </Select>
                </div>
              </CardContent>
              <div className="flex justify-end border-t border-line px-5 py-3.5">
                <Button onClick={saveBusiness}>
                  <Save className="h-4 w-4" />
                  Save changes
                </Button>
              </div>
            </Card>
          ) : null}

          {tab === 'profile' ? (
            <Card>
              <CardHeader title="User profile" description="Your personal account details." />
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                    {(profile.name || 'B')
                      .split(' ')
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase())
                      .join('')}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{profile.name || 'Your name'}</p>
                    <div className="mt-0.5">
                      <RoleBadge role={user?.role ?? 'OWNER'} />
                    </div>
                  </div>
                </div>
                <Input
                  label="Full name"
                  value={profile.name}
                  onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
                  error={profileErrors.name}
                />
                <Input
                  label="Email address"
                  type="email"
                  value={profile.email}
                  onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))}
                  error={profileErrors.email}
                />
                <div>
                  <p className="text-[13px] font-medium text-ink">Role</p>
                  <div className="mt-1.5">
                    <RoleBadge role={user?.role ?? 'OWNER'} />
                  </div>
                  <p className="mt-1 text-[11px] text-ink-muted">Roles are changed from the Team Members page.</p>
                </div>
              </CardContent>
              <div className="flex justify-end border-t border-line px-5 py-3.5">
                <Button onClick={saveProfile}>
                  <Save className="h-4 w-4" />
                  Save changes
                </Button>
              </div>
            </Card>
          ) : null}

          {tab === 'password' ? (
            <Card>
              <CardHeader title="Password settings" description="Keep your account secure with a strong password." />
              <CardContent className="space-y-4">
                <div className="flex items-start gap-2 rounded-lg border border-brand-100 bg-brand-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-brand-800">
                  <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Password changes are simulated in this frontend demo.
                </div>
                <Input
                  label="Current password"
                  type="password"
                  autoComplete="current-password"
                  value={password.current}
                  onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))}
                  error={passwordErrors.current}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    value={password.next}
                    onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))}
                    error={passwordErrors.next}
                    hint="Use at least 8 characters."
                  />
                  <Input
                    label="Confirm new password"
                    type="password"
                    value={password.confirm}
                    onChange={(event) => setPassword((current) => ({ ...current, confirm: event.target.value }))}
                    error={passwordErrors.confirm}
                  />
                </div>
              </CardContent>
              <div className="flex justify-end border-t border-line px-5 py-3.5">
                <Button onClick={savePassword}>Update password</Button>
              </div>
            </Card>
          ) : null}

          {tab === 'permissions' ? (
            <Card>
              <CardHeader
                title="Team permissions"
                description="Review which roles can access each part of BizFlow."
              />
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line bg-canvas/60">
                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                          Permission
                        </th>
                        {ROLES.map((role) => (
                          <th key={role} className="px-4 py-2.5 text-center">
                            <RoleBadge role={role} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {permissions.map((row, rowIndex) => (
                        <tr key={row.label}>
                          <td className="px-4 py-3 text-sm text-ink">{row.label}</td>
                          {ROLES.map((role) => {
                            const allowed = row.roles[role]
                            return (
                              <td key={role} className="px-4 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => togglePermission(rowIndex, role)}
                                  disabled={role === 'OWNER'}
                                  aria-label={`${allowed ? 'Disable' : 'Enable'} ${row.label} for ${role}`}
                                  aria-pressed={allowed}
                                  className={cn(
                                    'inline-flex h-6 w-6 items-center justify-center rounded-md border transition',
                                    allowed
                                      ? 'border-teal/30 bg-teal-50 text-teal-700'
                                      : 'border-line bg-surface text-ink-faint hover:bg-canvas',
                                    role === 'OWNER' && 'cursor-not-allowed opacity-70',
                                  )}
                                >
                                  {allowed ? <Check className="h-3.5 w-3.5" /> : <span className="h-1 w-2 rounded-full bg-current" />}
                                </button>
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5">
                  <p className="text-[11px] text-ink-muted">Owner access cannot be restricted in the demo.</p>
                  <Button
                    onClick={() =>
                      toast({ title: 'Permissions saved', description: 'Role access updated for this demo workspace.' })
                    }
                  >
                    <Save className="h-4 w-4" />
                    Save permissions
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
