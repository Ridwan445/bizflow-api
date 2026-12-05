import type { MovementType, StockMovement } from './types'

const m = (
  id: string,
  date: string,
  productId: string,
  productName: string,
  type: MovementType,
  quantity: number,
  user: string,
  notes: string,
): StockMovement => ({ id, date, productId, productName, type, quantity, user, notes })

export const INITIAL_MOVEMENTS: StockMovement[] = [
  m('mov-01', '2026-12-05T09:12:00', 'prd-01', 'Morning Brew Coffee 250g', 'OUT', 10, 'Samuel Ade', 'Sale BF-2480'),
  m('mov-02', '2026-12-05T08:40:00', 'prd-15', 'Cocoa Bread Loaf', 'IN', 24, 'Tunde Bakare', 'Morning delivery from Golden Crust'),
  m('mov-03', '2026-12-05T08:05:00', 'prd-07', 'Full Cream Milk 1L', 'IN', 18, 'Tunde Bakare', 'Weekly dairy delivery'),
  m('mov-04', '2026-12-04T18:12:00', 'prd-03', 'Sparkling Water 50cl', 'OUT', 24, 'Samuel Ade', 'Sold out — restock requested'),
  m('mov-05', '2026-12-04T16:30:00', 'prd-17', 'Cotton T-Shirt', 'ADJUSTMENT', 42, 'Adaeze Okafor', 'Stock count correction after audit'),
  m('mov-06', '2026-12-04T14:05:00', 'prd-18', 'Ankara Tote Bag', 'OUT', 2, 'Samuel Ade', 'Sale BF-2478'),
  m('mov-07', '2026-12-04T10:22:00', 'prd-13', 'Shea Body Lotion 400ml', 'IN', 36, 'Tunde Bakare', 'Supplier delivery — Naturelle Labs'),
  m('mov-08', '2026-12-03T16:32:00', 'prd-09', 'Butter 250g', 'OUT', 4, 'Ngozi Eze', 'Sale BF-2476'),
  m('mov-09', '2026-12-03T09:26:00', 'prd-05', 'Plantain Crisps 80g', 'OUT', 8, 'Samuel Ade', 'Damaged packs written off'),
  m('mov-10', '2026-12-02T15:48:00', 'prd-12', 'Paper Towels 2pk', 'IN', 12, 'Tunde Bakare', 'Supplier delivery — CleanHome'),
  m('mov-11', '2026-12-02T11:05:00', 'prd-10', 'Dishwashing Liquid 1L', 'IN', 60, 'Tunde Bakare', 'Supplier delivery — CleanHome'),
  m('mov-12', '2026-12-01T09:40:00', 'prd-11', 'Laundry Powder 2kg', 'OUT', 6, 'Ngozi Eze', 'Sale BF-2472'),
  m('mov-13', '2026-11-30T12:20:00', 'prd-04', 'Cassava Chips 120g', 'IN', 90, 'Tunde Bakare', 'Bulk order received'),
  m('mov-14', '2026-11-29T14:22:00', 'prd-08', 'Greek Yogurt 500ml', 'OUT', 9, 'Samuel Ade', 'Near-expiry stock withdrawn'),
]
