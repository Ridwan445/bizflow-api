import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  section: 'Workspace' | 'Insights' | 'Administration'
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, section: 'Workspace' },
  { to: '/products', label: 'Products', icon: Package, section: 'Workspace' },
  { to: '/inventory', label: 'Inventory', icon: Boxes, section: 'Workspace' },
  { to: '/stock-movements', label: 'Stock Movements', icon: ArrowLeftRight, section: 'Workspace' },
  { to: '/sales', label: 'Sales', icon: ShoppingCart, section: 'Workspace' },
  { to: '/reports', label: 'Reports', icon: BarChart3, section: 'Insights' },
  { to: '/team', label: 'Team Members', icon: Users, section: 'Administration' },
  { to: '/settings', label: 'Settings', icon: Settings, section: 'Administration' },
]

export const SECTIONS: NavItem['section'][] = ['Workspace', 'Insights', 'Administration']

export const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Overview', subtitle: 'Business performance at a glance' },
  '/products': { title: 'Products', subtitle: 'Manage your product catalogue' },
  '/inventory': { title: 'Inventory', subtitle: 'Track stock levels across the business' },
  '/stock-movements': { title: 'Stock Movements', subtitle: 'Every addition, reduction and adjustment' },
  '/sales': { title: 'Sales', subtitle: 'Record sales and review your history' },
  '/reports': { title: 'Reports', subtitle: 'Sales, inventory and movement summaries' },
  '/team': { title: 'Team Members', subtitle: 'People and access to your business' },
  '/settings': { title: 'Settings', subtitle: 'Business, profile and permissions' },
}
