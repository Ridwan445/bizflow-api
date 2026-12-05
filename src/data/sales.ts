import type { Sale, SaleItem, SaleStatus, PaymentMethod } from './types'

const item = (productId: string, name: string, quantity: number, price: number): SaleItem => ({
  productId,
  name,
  quantity,
  price,
})

const sale = (
  id: string,
  reference: string,
  date: string,
  customer: string,
  items: SaleItem[],
  status: SaleStatus,
  method: PaymentMethod,
): Sale => ({
  id,
  reference,
  date,
  customer,
  items,
  amount: items.reduce((sum, line) => sum + line.price * line.quantity, 0),
  status,
  method,
})

export const INITIAL_SALES: Sale[] = [
  sale('sal-01', 'BF-2481', '2026-12-05T10:24:00', 'Walk-in Customer', [
    item('prd-17', 'Cotton T-Shirt', 2, 7500),
    item('prd-14', 'Herbal Soap Bar', 4, 1800),
    item('prd-13', 'Shea Body Lotion 400ml', 2, 5600),
  ], 'Paid', 'Cash'),
  sale('sal-02', 'BF-2480', '2026-12-05T09:12:00', 'Adaeze Stores (Wholesale)', [
    item('prd-01', 'Morning Brew Coffee 250g', 10, 4200),
    item('prd-07', 'Full Cream Milk 1L', 6, 4200),
    item('prd-11', 'Laundry Powder 2kg', 4, 8500),
  ], 'Paid', 'Transfer'),
  sale('sal-03', 'BF-2479', '2026-12-04T17:40:00', 'Chinedu Obi', [
    item('prd-15', 'Cocoa Bread Loaf', 2, 2200),
    item('prd-08', 'Greek Yogurt 500ml', 2, 3600),
    item('prd-06', 'Dark Chocolate Bar 90g', 1, 2800),
  ], 'Pending', 'POS'),
  sale('sal-04', 'BF-2478', '2026-12-04T14:05:00', 'Walk-in Customer', [
    item('prd-18', 'Ankara Tote Bag', 2, 9500),
    item('prd-14', 'Herbal Soap Bar', 3, 1800),
  ], 'Paid', 'Cash'),
  sale('sal-05', 'BF-2477', '2026-12-04T11:18:00', 'Grace Nwosu', [
    item('prd-10', 'Dishwashing Liquid 1L', 1, 3200),
    item('prd-12', 'Paper Towels 2pk', 2, 2400),
  ], 'Refunded', 'Transfer'),
  sale('sal-06', 'BF-2476', '2026-12-03T16:32:00', 'Mama Nkechi Stores', [
    item('prd-07', 'Full Cream Milk 1L', 12, 4200),
    item('prd-15', 'Cocoa Bread Loaf', 8, 2200),
    item('prd-09', 'Butter 250g', 4, 2900),
  ], 'Paid', 'Transfer'),
  sale('sal-07', 'BF-2475', '2026-12-03T12:47:00', 'Walk-in Customer', [
    item('prd-04', 'Cassava Chips 120g', 5, 1200),
    item('prd-03', 'Sparkling Water 50cl', 6, 700),
  ], 'Paid', 'Cash'),
  sale('sal-08', 'BF-2474', '2026-12-02T15:20:00', 'Ifeoma Balogun', [
    item('prd-17', 'Cotton T-Shirt', 1, 7500),
    item('prd-13', 'Shea Body Lotion 400ml', 1, 5600),
  ], 'Pending', 'POS'),
  sale('sal-09', 'BF-2473', '2026-12-02T10:05:00', 'Walk-in Customer', [
    item('prd-01', 'Morning Brew Coffee 250g', 2, 4200),
    item('prd-02', 'Green Tea Box (25 bags)', 1, 3100),
  ], 'Paid', 'Cash'),
  sale('sal-10', 'BF-2472', '2026-12-01T17:55:00', 'Sunday Market Stall', [
    item('prd-11', 'Laundry Powder 2kg', 6, 8500),
    item('prd-10', 'Dishwashing Liquid 1L', 6, 3200),
  ], 'Paid', 'Transfer'),
]
