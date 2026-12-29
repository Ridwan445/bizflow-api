import { useMemo, useState } from 'react'
import { Check, Minus, Search, ShieldCheck, UserPlus, Users, X } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { MemberStatusBadge, RoleBadge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { ActionMenu } from '../components/ui/Popover'
import { Table, TBody, TD, TH, THead, TR } from '../components/ui/Table'
import { EmptyState, TableSkeleton } from '../components/ui/States'
import { Modal } from '../components/ui/Overlay'
import { useToast } from '../components/ui/Toast'
import { useAppData } from '../store/AppData'
import { useDelayedLoading } from '../hooks/useDelayedLoading'
import { PERMISSIONS, ROLE_DESCRIPTIONS } from '../data/team'
import type { Role, TeamMember } from '../data/types'
import { isValidEmail, relativeTime } from '../lib/format'

const ROLES: Role[] = ['OWNER', 'ADMIN', 'ACCOUNTANT', 'STAFF']

function InviteMemberModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { inviteMember, team } = useAppData()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('STAFF')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  const reset = () => {
    setName('')
    setEmail('')
    setRole('STAFF')
    setErrors({})
  }

  const handleSubmit = () => {
    const nextErrors: typeof errors = {}
    if (!name.trim()) nextErrors.name = "Enter the member's full name."
    if (!email.trim()) nextErrors.email = 'Enter an email address.'
    else if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.'
    else if (team.some((member) => member.email.toLowerCase() === email.trim().toLowerCase())) {
      nextErrors.email = 'That email is already on your team.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    inviteMember({ name: name.trim(), email: email.trim(), role })
    toast({ title: 'Invitation sent', description: `${name.trim()} was invited as ${role.toLowerCase()}.` })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset()
        onClose()
      }}
      title="Invite a team member"
      description="Give someone access to your business workspace."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Send invite</Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input
          label="Full name"
          placeholder="e.g. Fatima Yusuf"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
        />
        <Input
          label="Email address"
          type="email"
          placeholder="name@business.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />
        <Select label="Role" value={role} onChange={(event) => setRole(event.target.value as Role)}>
          {ROLES.filter((item) => item !== 'OWNER').map((item) => (
            <option key={item} value={item}>
              {item.charAt(0) + item.slice(1).toLowerCase()} — {ROLE_DESCRIPTIONS[item]}
            </option>
          ))}
        </Select>
        <p className="rounded-lg bg-canvas/70 px-3 py-2.5 text-[11px] leading-relaxed text-ink-muted">
          Demo environment: no email is sent. The invited member appears in your team list with an Invited status.
        </p>
      </div>
    </Modal>
  )
}

export default function TeamPage() {
  const { team, updateMember, removeMember } = useAppData()
  const loading = useDelayedLoading()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return team
    return team.filter(
      (member) =>
        member.name.toLowerCase().includes(needle) ||
        member.email.toLowerCase().includes(needle) ||
        member.role.toLowerCase().includes(needle),
    )
  }, [team, query])

  const counts = useMemo(() => {
    return ROLES.map((role) => ({ role, count: team.filter((member) => member.role === role).length }))
  }, [team])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Team members"
        description="Manage who can access your business and what they can do."
        actions={
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Invite member
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {counts.map(({ role, count }) => (
          <div key={role} className="rounded-xl border border-line bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <RoleBadge role={role} />
              <span className="text-lg font-semibold text-ink tabular-nums">{count}</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">{ROLE_DESCRIPTIONS[role]}</p>
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 border-b border-line py-4 sm:flex-row sm:items-center sm:justify-between">
          <Input
            wrapperClassName="w-full sm:max-w-xs"
            placeholder="Search name, email or role"
            aria-label="Search team members"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            rightSlot={
              query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded-md p-1.5 text-ink-faint hover:bg-canvas hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : undefined
            }
          />
          <p className="text-xs text-ink-muted">
            <span className="font-semibold text-ink">{filtered.length}</span> of {team.length} members
          </p>
        </CardContent>

        {loading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No members found"
            description="Try a different search term to find your team."
            action={
              <Button variant="secondary" onClick={() => setQuery('')}>
                Clear search
              </Button>
            }
          />
        ) : (
          <Table minWidth="min-w-[860px]">
            <THead>
              <TH>Member</TH>
              <TH>Role</TH>
              <TH>Status</TH>
              <TH>Last active</TH>
              <TH className="text-right">Actions</TH>
            </THead>
            <TBody>
              {filtered.map((member) => (
                <TR key={member.id}>
                  <TD>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={member.name} />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{member.name}</p>
                        <p className="truncate text-[11px] text-ink-muted">{member.email}</p>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <RoleBadge role={member.role} />
                  </TD>
                  <TD>
                    <MemberStatusBadge status={member.status} />
                  </TD>
                  <TD className="whitespace-nowrap text-ink-muted">{relativeTime(member.lastActive)}</TD>
                  <TD>
                    <div className="flex items-center justify-end gap-1">
                      <Select
                        aria-label={`Change role for ${member.name}`}
                        value={member.role}
                        disabled={member.role === 'OWNER'}
                        onChange={(event) => {
                          const role = event.target.value as Role
                          updateMember(member.id, { role })
                          toast({ title: 'Role updated', description: `${member.name} is now ${role.toLowerCase()}.` })
                        }}
                        wrapperClassName="w-32"
                        className="h-8 text-xs"
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role.charAt(0) + role.slice(1).toLowerCase()}
                          </option>
                        ))}
                      </Select>
                      <ActionMenu
                        items={[
                          {
                            label: member.status === 'Suspended' ? 'Reactivate access' : 'Suspend access',
                            onSelect: () => {
                              updateMember(member.id, {
                                status: member.status === 'Suspended' ? 'Active' : 'Suspended',
                              })
                              toast({
                                title: member.status === 'Suspended' ? 'Access restored' : 'Access suspended',
                                description: member.name,
                                variant: 'info',
                              })
                            },
                            disabled: member.role === 'OWNER',
                          },
                          {
                            label: 'Remove from team',
                            danger: true,
                            onSelect: () => setRemoveTarget(member),
                            disabled: member.role === 'OWNER',
                          },
                        ]}
                      />
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <Card>
        <CardHeader
          title="Role permissions"
          description="What each role can do in BizFlow"
          action={
            <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-teal" />
              Illustrative in this demo
            </span>
          }
        />
        <CardContent className="p-0">
          <Table minWidth="min-w-[640px]">
            <THead>
              <TH>Permission</TH>
              {ROLES.map((role) => (
                <TH key={role} className="text-center">
                  <span className="inline-flex justify-center">
                    <RoleBadge role={role} />
                  </span>
                </TH>
              ))}
            </THead>
            <TBody>
              {PERMISSIONS.map((permission) => (
                <TR key={permission.label}>
                  <TD className="text-ink">{permission.label}</TD>
                  {ROLES.map((role) => (
                    <TD key={role} className="text-center">
                      {permission.roles[role] ? (
                        <Check className="mx-auto h-4 w-4 text-success" aria-label="Allowed" />
                      ) : (
                        <Minus className="mx-auto h-4 w-4 text-ink-faint" aria-label="Not allowed" />
                      )}
                    </TD>
                  ))}
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>

      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} />

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="Remove team member"
        description="This member will lose access to the workspace."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRemoveTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!removeTarget) return
                removeMember(removeTarget.id)
                toast({ title: 'Member removed', description: removeTarget.name, variant: 'info' })
                setRemoveTarget(null)
              }}
            >
              Remove member
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink-muted">
          Remove <span className="font-semibold text-ink">{removeTarget?.name}</span> from the team? You can invite them
          again later.
        </p>
      </Modal>
    </div>
  )
}
