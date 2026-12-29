export type Role = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'STAFF'

export type ProductStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'

export type MovementType = 'IN' | 'OUT' | 'ADJUSTMENT'

export type SaleStatus = 'Paid' | 'Pending' | 'Refunded'

export type PaymentMethod = 'Cash' | 'Transfer' | 'POS'

export type MemberStatus = 'Active' | 'Invited' | 'Suspended'

export interface ProductVariant {
  id: string
  label: string
  quantity: number
}

export interface Product {
  id: string
  name: string
  sku: string
  category: string
  price: number
  cost: number
  quantity: number
  reorderLevel: number
  supplier: string
  updatedAt: string
  variants?: ProductVariant[]
}

export interface SaleItem {
  productId: string
  name: string
  quantity: number
  price: number
}

export interface Sale {
  id: string
  reference: string
  date: string
  customer: string
  items: SaleItem[]
  amount: number
  status: SaleStatus
  method: PaymentMethod
}

export interface StockMovement {
  id: string
  date: string
  productId: string
  productName: string
  type: MovementType
  quantity: number
  user: string
  notes: string
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Role
  status: MemberStatus
  lastActive: string
  joined: string
}

export interface SessionUser {
  name: string
  email: string
  role: Role
  businessName: string
  businessEmail: string
  businessPhone: string
  businessAddress: string
}
