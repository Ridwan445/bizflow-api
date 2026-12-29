import type { Product, ProductStatus } from './types'

export const productStatus = (quantity: number, reorderLevel: number): ProductStatus => {
  if (quantity <= 0) return 'Out of Stock'
  if (quantity <= reorderLevel) return 'Low Stock'
  return 'In Stock'
}

export const CATEGORIES = [
  'Beverages',
  'Snacks',
  'Dairy',
  'Household',
  'Personal Care',
  'Bakery',
  'Apparel',
]

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'prd-01', name: 'Morning Brew Coffee 250g', sku: 'BF-BEV-001', category: 'Beverages', price: 4200, cost: 2600, quantity: 38, reorderLevel: 12, supplier: 'Highland Roasters', updatedAt: '2026-12-04T09:15:00' },
  { id: 'prd-02', name: 'Green Tea Box (25 bags)', sku: 'BF-BEV-002', category: 'Beverages', price: 3100, cost: 1750, quantity: 24, reorderLevel: 10, supplier: 'Highland Roasters', updatedAt: '2026-12-01T14:40:00' },
  { id: 'prd-03', name: 'Sparkling Water 50cl', sku: 'BF-BEV-003', category: 'Beverages', price: 700, cost: 380, quantity: 0, reorderLevel: 24, supplier: 'AquaVille', updatedAt: '2026-12-04T18:12:00' },
  { id: 'prd-04', name: 'Cassava Chips 120g', sku: 'BF-SNK-001', category: 'Snacks', price: 1200, cost: 640, quantity: 86, reorderLevel: 20, supplier: 'Naija Snacks Co.', updatedAt: '2026-11-30T12:20:00' },
  { id: 'prd-05', name: 'Plantain Crisps 80g', sku: 'BF-SNK-002', category: 'Snacks', price: 1500, cost: 800, quantity: 12, reorderLevel: 15, supplier: 'Naija Snacks Co.', updatedAt: '2026-12-03T09:26:00' },
  { id: 'prd-06', name: 'Dark Chocolate Bar 90g', sku: 'BF-SNK-003', category: 'Snacks', price: 2800, cost: 1600, quantity: 44, reorderLevel: 10, supplier: 'Cocoa House', updatedAt: '2026-11-28T10:05:00' },
  { id: 'prd-07', name: 'Full Cream Milk 1L', sku: 'BF-DRY-001', category: 'Dairy', price: 4200, cost: 3100, quantity: 18, reorderLevel: 12, supplier: 'Farm Fresh Dairy', updatedAt: '2026-12-05T07:10:00' },
  { id: 'prd-08', name: 'Greek Yogurt 500ml', sku: 'BF-DRY-002', category: 'Dairy', price: 3600, cost: 2400, quantity: 6, reorderLevel: 10, supplier: 'Farm Fresh Dairy', updatedAt: '2026-12-04T16:10:00' },
  { id: 'prd-09', name: 'Butter 250g', sku: 'BF-DRY-003', category: 'Dairy', price: 2900, cost: 2000, quantity: 0, reorderLevel: 8, supplier: 'Farm Fresh Dairy', updatedAt: '2026-12-02T08:15:00' },
  { id: 'prd-10', name: 'Dishwashing Liquid 1L', sku: 'BF-HHD-001', category: 'Household', price: 3200, cost: 1900, quantity: 54, reorderLevel: 15, supplier: 'CleanHome Supplies', updatedAt: '2026-12-02T11:05:00' },
  { id: 'prd-11', name: 'Laundry Powder 2kg', sku: 'BF-HHD-002', category: 'Household', price: 8500, cost: 5600, quantity: 22, reorderLevel: 10, supplier: 'CleanHome Supplies', updatedAt: '2026-12-01T09:40:00' },
  { id: 'prd-12', name: 'Paper Towels 2pk', sku: 'BF-HHD-003', category: 'Household', price: 2400, cost: 1400, quantity: 9, reorderLevel: 12, supplier: 'CleanHome Supplies', updatedAt: '2026-12-01T16:44:00' },
  { id: 'prd-13', name: 'Shea Body Lotion 400ml', sku: 'BF-PER-001', category: 'Personal Care', price: 5600, cost: 3400, quantity: 37, reorderLevel: 10, supplier: 'Naturelle Labs', updatedAt: '2026-11-29T14:22:00' },
  { id: 'prd-14', name: 'Herbal Soap Bar', sku: 'BF-PER-002', category: 'Personal Care', price: 1800, cost: 900, quantity: 64, reorderLevel: 20, supplier: 'Naturelle Labs', updatedAt: '2026-11-27T10:15:00' },
  { id: 'prd-15', name: 'Cocoa Bread Loaf', sku: 'BF-BAK-001', category: 'Bakery', price: 2200, cost: 1200, quantity: 14, reorderLevel: 10, supplier: 'Golden Crust Bakery', updatedAt: '2026-12-05T07:30:00' },
  { id: 'prd-16', name: 'Croissant Pack', sku: 'BF-BAK-002', category: 'Bakery', price: 3000, cost: 1700, quantity: 0, reorderLevel: 8, supplier: 'Golden Crust Bakery', updatedAt: '2026-11-30T07:55:00' },
  {
    id: 'prd-17',
    name: 'Cotton T-Shirt',
    sku: 'BF-APP-001',
    category: 'Apparel',
    price: 7500,
    cost: 4200,
    quantity: 42,
    reorderLevel: 12,
    supplier: 'Lagos Textiles',
    updatedAt: '2026-12-03T13:05:00',
    variants: [
      { id: 'var-1', label: 'Small · Black', quantity: 12 },
      { id: 'var-2', label: 'Medium · Black', quantity: 14 },
      { id: 'var-3', label: 'Large · Navy', quantity: 10 },
      { id: 'var-4', label: 'Medium · White', quantity: 6 },
    ],
  },
  {
    id: 'prd-18',
    name: 'Ankara Tote Bag',
    sku: 'BF-APP-002',
    category: 'Apparel',
    price: 9500,
    cost: 5400,
    quantity: 15,
    reorderLevel: 10,
    supplier: 'Lagos Textiles',
    updatedAt: '2026-11-26T15:48:00',
    variants: [
      { id: 'var-5', label: 'Natural', quantity: 9 },
      { id: 'var-6', label: 'Indigo', quantity: 6 },
    ],
  },
]
