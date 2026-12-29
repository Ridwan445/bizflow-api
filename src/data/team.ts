import type { TeamMember } from './types'

export const INITIAL_TEAM: TeamMember[] = [
  { id: 'tm-01', name: 'Adaeze Okafor', email: 'adaeze@bizflow.ng', role: 'OWNER', status: 'Active', lastActive: '2026-12-05T12:40:00', joined: '2024-02-11' },
  { id: 'tm-02', name: 'Tunde Bakare', email: 'tunde@bizflow.ng', role: 'ADMIN', status: 'Active', lastActive: '2026-12-05T11:18:00', joined: '2024-06-03' },
  { id: 'tm-03', name: 'Ngozi Eze', email: 'ngozi@bizflow.ng', role: 'ACCOUNTANT', status: 'Active', lastActive: '2026-12-04T17:02:00', joined: '2025-01-20' },
  { id: 'tm-04', name: 'Samuel Ade', email: 'samuel@bizflow.ng', role: 'STAFF', status: 'Active', lastActive: '2026-12-05T08:55:00', joined: '2025-08-14' },
  { id: 'tm-05', name: 'Fatima Yusuf', email: 'fatima@bizflow.ng', role: 'STAFF', status: 'Invited', lastActive: '2026-12-01T09:00:00', joined: '2026-12-01' },
  { id: 'tm-06', name: 'Emeka Nnamdi', email: 'emeka@bizflow.ng', role: 'STAFF', status: 'Suspended', lastActive: '2026-11-18T14:36:00', joined: '2025-03-09' },
]

export const ROLE_DESCRIPTIONS: Record<string, string> = {
  OWNER: 'Full access, billing and business settings',
  ADMIN: 'Manage products, stock, sales and team',
  ACCOUNTANT: 'View sales, reports and financial data',
  STAFF: 'Record sales and update stock levels',
}

export interface PermissionRow {
  label: string
  roles: Record<'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'STAFF', boolean>
}

export const PERMISSIONS: PermissionRow[] = [
  { label: 'View dashboard', roles: { OWNER: true, ADMIN: true, ACCOUNTANT: true, STAFF: true } },
  { label: 'Manage products', roles: { OWNER: true, ADMIN: true, ACCOUNTANT: false, STAFF: false } },
  { label: 'Adjust stock levels', roles: { OWNER: true, ADMIN: true, ACCOUNTANT: false, STAFF: true } },
  { label: 'Record sales', roles: { OWNER: true, ADMIN: true, ACCOUNTANT: false, STAFF: true } },
  { label: 'View reports', roles: { OWNER: true, ADMIN: true, ACCOUNTANT: true, STAFF: false } },
  { label: 'Manage team members', roles: { OWNER: true, ADMIN: true, ACCOUNTANT: false, STAFF: false } },
  { label: 'Business settings & billing', roles: { OWNER: true, ADMIN: false, ACCOUNTANT: false, STAFF: false } },
]
