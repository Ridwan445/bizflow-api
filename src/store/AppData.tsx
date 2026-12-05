import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { MovementType, PaymentMethod, Product, Role, Sale, SaleItem, SaleStatus, StockMovement, TeamMember } from '../data/types'
import { INITIAL_PRODUCTS } from '../data/products'
import { INITIAL_SALES } from '../data/sales'
import { INITIAL_MOVEMENTS } from '../data/movements'
import { INITIAL_TEAM } from '../data/team'
import { newId } from '../lib/format'

export interface ProductInput {
  name: string
  sku: string
  category: string
  price: number
  cost: number
  quantity: number
  reorderLevel: number
  supplier: string
  variants?: { id: string; label: string; quantity: number }[]
}

interface SaleInput {
  customer: string
  items: SaleItem[]
  method: PaymentMethod
  status: SaleStatus
}

interface AppDataValue {
  products: Product[]
  sales: Sale[]
  movements: StockMovement[]
  team: TeamMember[]
  addProduct: (input: ProductInput) => Product
  updateProduct: (id: string, input: ProductInput) => void
  adjustStock: (input: { productId: string; type: MovementType; quantity: number; note: string; user: string }) => void
  addSale: (input: SaleInput) => Sale
  inviteMember: (input: { name: string; email: string; role: Role }) => TeamMember
  updateMember: (id: string, patch: Partial<Pick<TeamMember, 'role' | 'status'>>) => void
  removeMember: (id: string) => void
}

const AppDataContext = createContext<AppDataValue | null>(null)

const nowIso = () => new Date().toISOString()

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES)
  const [movements, setMovements] = useState<StockMovement[]>(INITIAL_MOVEMENTS)
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM)

  const addProduct = useCallback((input: ProductInput) => {
    const product: Product = { ...input, id: newId('prd'), updatedAt: nowIso() }
    setProducts((current) => [product, ...current])
    return product
  }, [])

  const updateProduct = useCallback((id: string, input: ProductInput) => {
    setProducts((current) =>
      current.map((product) => (product.id === id ? { ...product, ...input, updatedAt: nowIso() } : product)),
    )
  }, [])

  const adjustStock = useCallback(
    (input: { productId: string; type: MovementType; quantity: number; note: string; user: string }) => {
      setProducts((current) =>
        current.map((product) => {
          if (product.id !== input.productId) return product
          const quantity =
            input.type === 'IN'
              ? product.quantity + input.quantity
              : input.type === 'OUT'
                ? product.quantity - input.quantity
                : input.quantity
          return { ...product, quantity: Math.max(0, quantity), updatedAt: nowIso() }
        }),
      )

      const product = products.find((item) => item.id === input.productId)
      const movement: StockMovement = {
        id: newId('mov'),
        date: nowIso(),
        productId: input.productId,
        productName: product?.name ?? 'Unknown product',
        type: input.type,
        quantity: input.quantity,
        user: input.user,
        notes: input.note || 'Manual stock adjustment',
      }
      setMovements((current) => [movement, ...current])
    },
    [products],
  )

  const addSale = useCallback(
    (input: SaleInput) => {
      const sale: Sale = {
        id: newId('sal'),
        reference: `BF-${2482 + sales.length}`,
        date: nowIso(),
        customer: input.customer,
        items: input.items,
        amount: input.items.reduce((sum, line) => sum + line.price * line.quantity, 0),
        status: input.status,
        method: input.method,
      }

      setSales((current) => [sale, ...current])
      setProducts((current) =>
        current.map((product) => {
          const line = input.items.find((entry) => entry.productId === product.id)
          if (!line) return product
          return { ...product, quantity: Math.max(0, product.quantity - line.quantity), updatedAt: nowIso() }
        }),
      )

      const created: StockMovement[] = input.items.map((line) => ({
        id: newId('mov'),
        date: nowIso(),
        productId: line.productId,
        productName: line.name,
        type: 'OUT',
        quantity: line.quantity,
        user: 'Adaeze Okafor',
        notes: `Sale ${sale.reference}`,
      }))
      setMovements((current) => [...created, ...current])
      return sale
    },
    [sales.length],
  )

  const inviteMember = useCallback((input: { name: string; email: string; role: Role }) => {
    const member: TeamMember = {
      id: newId('tm'),
      name: input.name,
      email: input.email.toLowerCase(),
      role: input.role,
      status: 'Invited',
      lastActive: nowIso(),
      joined: new Date().toISOString().slice(0, 10),
    }
    setTeam((current) => [...current, member])
    return member
  }, [])

  const updateMember = useCallback((id: string, patch: Partial<Pick<TeamMember, 'role' | 'status'>>) => {
    setTeam((current) => current.map((member) => (member.id === id ? { ...member, ...patch } : member)))
  }, [])

  const removeMember = useCallback((id: string) => {
    setTeam((current) => current.filter((member) => member.id !== id))
  }, [])

  const value = useMemo(
    () => ({
      products,
      sales,
      movements,
      team,
      addProduct,
      updateProduct,
      adjustStock,
      addSale,
      inviteMember,
      updateMember,
      removeMember,
    }),
    [products, sales, movements, team, addProduct, updateProduct, adjustStock, addSale, inviteMember, updateMember, removeMember],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppDataValue {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData must be used inside AppDataProvider')
  return context
}
