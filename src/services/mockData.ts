import type {
  Business,
  Customer,
  Expense,
  PaymentMethod,
  PaymentStatus,
  Product,
  Sale,
  SaleItem,
  StaffMember,
  User,
} from "@/types";

export type StoredProduct = Product & { businessId: string };
export type StoredCustomer = Customer & { businessId: string };
export type StoredSale = Sale & { businessId: string };
export type StoredExpense = Expense & { businessId: string };
export type StoredStaff = StaffMember & { businessId: string };

/* Deterministic pseudo-random so the prototype looks identical on every launch. */
let seed = 20260114;
const rand = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;

const daysAgo = (days: number, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, Math.floor(rand() * 59), 0, 0);
  return date.toISOString();
};

export const MOCK_USER: User = {
  id: "usr-001",
  name: "Adaeze Balogun",
  email: "adaeze@adireandco.com",
  phone: "+234 802 415 8890",
  role: "OWNER",
  businessId: "biz-adire",
  createdAt: daysAgo(240),
};

export const mockBusinesses: Business[] = [
  {
    id: "biz-adire",
    name: "Adire & Co.",
    type: "Fashion & Apparel",
    role: "OWNER",
    email: "hello@adireandco.com",
    website: "adireandco.com",
    phone: "+234 802 415 8890",
    address: "12B Admiralty Way",
    city: "Lekki",
    state: "Lagos",
    country: "Nigeria",
    currency: "NGN",
    taxId: "NG-2214-8890",
    memberCount: 6,
  },
  {
    id: "biz-zuri",
    name: "Zuri Electronics",
    type: "Electronics Retail",
    role: "ADMIN",
    email: "store@zurielectronics.ng",
    phone: "+234 806 771 2200",
    website: "zurielectronics.ng",
    address: "5 Allen Avenue",
    city: "Ikeja",
    state: "Lagos",
    country: "Nigeria",
    currency: "NGN",
    taxId: "NG-4471-2201",
    memberCount: 4,
  },
];

type ProductSeed = [
  name: string,
  sku: string,
  category: string,
  cost: number,
  price: number,
  quantity: number,
  reorder: number,
  description: string,
];

const FASHION_PRODUCTS: ProductSeed[] = [
  ["Adire Silk Wrap Dress", "FAS-D-120", "Dresses", 14500, 32000, 18, 6, "Hand-dyed adire silk wrap dress with a tie waist."],
  ["Ankara Peplum Top", "FAS-D-104", "Tops", 6500, 15500, 4, 10, "Structured peplum top in wax print cotton."],
  ["Kente Blazer", "FAS-J-112", "Jackets", 22000, 48000, 9, 4, "Tailored single-breasted blazer in kente weave."],
  ["Aso-Oke Headwrap", "FAS-A-330", "Accessories", 2500, 6500, 40, 12, "Handwoven aso-oke headwrap, two metres."],
  ["Pleated Midi Skirt", "FAS-D-121", "Dresses", 9500, 22000, 11, 6, "Sunray pleated midi skirt with elastic waist."],
  ["Linen Camp Shirt", "FAS-M-221", "Menswear", 7500, 17500, 22, 8, "Breathable linen shirt with a camp collar."],
  ["Aso-Ebi Two Piece", "FAS-D-130", "Dresses", 18500, 42000, 2, 4, "Matching two-piece set in brocade fabric."],
  ["Denim Trucker Jacket", "FAS-J-118", "Jackets", 16000, 36000, 7, 5, "Mid-wash denim jacket with brass buttons."],
  ["Tailored Wide Trousers", "FAS-M-230", "Menswear", 10500, 24500, 6, 8, "High-waist wide-leg trousers in suiting fabric."],
  ["Beaded Statement Necklace", "FAS-A-311", "Accessories", 4200, 11500, 0, 6, "Layered bead necklace, hand-strung in Ilorin."],
  ["Leather Slide Sandals", "FAS-F-320", "Footwear", 9000, 21000, 13, 6, "Full-grain leather slides with a moulded footbed."],
  ["Silk Scarf Set", "FAS-A-333", "Accessories", 3200, 8500, 27, 10, "Set of two printed silk scarves."],
  ["Agbada Embroidered Set", "FAS-M-240", "Menswear", 28000, 62000, 5, 3, "Three-piece agbada with tonal embroidery."],
  ["Wrap Maxi Dress", "FAS-D-133", "Dresses", 12000, 27500, 14, 6, "Fluid wrap maxi dress in crepe."],
  ["Structured Leather Tote", "FAS-B-410", "Bags", 9800, 23000, 8, 5, "Structured tote in textured leather."],
  ["Beaded Cuff Bracelet", "FAS-A-312", "Accessories", 2200, 6500, 0, 6, "Hand-strung beaded cuff with brass clasp."],
];

const ELECTRONICS_PRODUCTS: ProductSeed[] = [
  ["Wireless Earbuds Pro", "ELC-101", "Audio", 18000, 39000, 14, 6, "Active noise cancelling earbuds with charging case."],
  ["Portable Bluetooth Speaker", "ELC-104", "Audio", 24000, 52000, 3, 5, "Water-resistant 20W speaker with carry strap."],
  ["20,000mAh Power Bank", "ELC-110", "Power", 12000, 26500, 0, 8, "Dual output power bank with USB-C PD."],
  ["USB-C Fast Charger", "ELC-114", "Power", 4500, 9800, 45, 15, "45W GaN wall charger with folding pins."],
  ["Smart Watch Series 6", "ELC-140", "Wearables", 38000, 82000, 3, 5, "AMOLED smart watch with heart-rate tracking."],
  ["LED Bulb Pack (5)", "ELC-118", "Home", 3800, 8500, 26, 10, "Energy-saving 10W LED bulbs."],
];

function toProducts(seeds: ProductSeed[], businessId: string): StoredProduct[] {
  return seeds.map(([name, sku, category, costPrice, sellingPrice, quantity, reorderLevel, description], index) => ({
    id: `prd-${sku.toLowerCase()}`,
    businessId,
    name,
    sku,
    category,
    description,
    costPrice,
    sellingPrice,
    quantity,
    reorderLevel,
    imageUrl: "",
    createdAt: daysAgo(200 - index * 5, 10),
    updatedAt: daysAgo(index % 19),
  }));
}

const FASHION_CUSTOMERS: [string, string, string, string][] = [
  ["Chiamaka Obi", "chiamaka.obi@gmail.com", "+234 803 221 4478", "18 Bourdillon Road, Ikoyi, Lagos"],
  ["Tunde Adebayo", "tunde.adebayo@outlook.com", "+234 806 774 9082", "4 Fola Osibo Street, Lekki"],
  ["Fatima Bello", "fatima.bello@yahoo.com", "+234 810 552 3389", "22 Isaac John Street, Ikeja"],
  ["Ngozi Eze", "ngozi.eze@gmail.com", "+234 806 118 7723", "31 Ogunlana Drive, Surulere"],
  ["Bola Ogun", "bola.ogun@gmail.com", "+234 813 447 9912", "9 Adeola Odeku Street, Victoria Island"],
  ["Zainab Yusuf", "zainab.yusuf@outlook.com", "+234 809 663 1147", "4 Bode Thomas Street, Surulere"],
  ["Ifeanyi Nwosu", "ifeanyi.nwosu@gmail.com", "+234 802 118 6623", "31 Ogui Road, Enugu"],
  ["Blessing Adeyemi", "blessing.adeyemi@gmail.com", "+234 815 902 4471", "6 Opebi Road, Ikeja"],
];

const ELECTRONICS_CUSTOMERS: [string, string, string, string][] = [
  ["Emeka Okonkwo", "emeka.okonkwo@outlook.com", "+234 803 889 1120", "7 Opebi Road, Ikeja"],
  ["Halima Sule", "halima.sule@gmail.com", "+234 810 224 9931", "12 Awolowo Way, Ikeja"],
  ["Chinedu Okoro", "chinedu.okoro@gmail.com", "+234 805 771 4420", "24 Ogba Road, Ikeja"],
  ["Folake Ajayi", "folake.ajayi@gmail.com", "+234 813 118 7742", "5 Allen Avenue, Ikeja"],
];

function toCustomers(rows: [string, string, string, string][], businessId: string): StoredCustomer[] {
  return rows.map(([name, email, phone, address], index) => ({
    id: `cus-${businessId.slice(-4)}-${index + 1}`,
    businessId,
    name,
    email,
    phone,
    address,
    notes: "",
    createdAt: daysAgo(300 - index * 18),
    totalSpent: 0,
    outstanding: 0,
    orders: 0,
  }));
}

export const mockProducts: StoredProduct[] = [
  ...toProducts(FASHION_PRODUCTS, "biz-adire"),
  ...toProducts(ELECTRONICS_PRODUCTS, "biz-zuri"),
];

export const mockCustomers: StoredCustomer[] = [
  ...toCustomers(FASHION_CUSTOMERS, "biz-adire"),
  ...toCustomers(ELECTRONICS_CUSTOMERS, "biz-zuri"),
];

const METHODS: PaymentMethod[] = ["Cash", "Transfer", "Card", "POS"];

function buildSales(
  businessId: string,
  count: number,
  createdBy: string[],
): StoredSale[] {
  const products = mockProducts.filter((product) => product.businessId === businessId);
  const customers = mockCustomers.filter((customer) => customer.businessId === businessId);
  const sales: StoredSale[] = [];

  for (let index = 0; index < count; index += 1) {
    const customer = customers[int(0, customers.length - 1)];
    const items: SaleItem[] = [];
    const lineCount = int(1, 3);
    for (let line = 0; line < lineCount; line += 1) {
      const product = products[int(0, products.length - 1)];
      if (items.some((existing) => existing.productId === product.id)) continue;
      items.push({
        productId: product.id,
        productName: product.name,
        quantity: int(1, 3),
        unitPrice: product.sellingPrice,
      });
    }
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const discount = rand() > 0.75 ? Math.round((subtotal * 0.05) / 100) * 100 : 0;
    const total = subtotal - discount;
    const roll = rand();
    const status: PaymentStatus = roll > 0.9 ? "UNPAID" : roll > 0.76 ? "PARTIAL" : "PAID";
    const amountPaid =
      status === "PAID" ? total : status === "PARTIAL" ? Math.round((total * 0.4) / 100) * 100 : 0;
    const days = Math.floor(Math.pow(rand(), 1.8) * 205);

    sales.push({
      id: `sal-${businessId.slice(-4)}-${index + 1}`,
      businessId,
      reference: `SALE-${2400 + index}`,
      customerId: customer.id,
      customerName: customer.name,
      items,
      subtotal,
      discount,
      tax: 0,
      total,
      amountPaid,
      paymentMethod: METHODS[int(0, METHODS.length - 1)],
      status,
      createdAt: daysAgo(days, int(9, 18)),
      createdBy: createdBy[int(0, createdBy.length - 1)],
    });
  }

  return sales;
}

export const mockSales: StoredSale[] = [
  ...buildSales("biz-adire", 96, ["Adaeze Balogun", "Emeka Obi", "Kelechi Nnamdi"]),
  ...buildSales("biz-zuri", 34, ["Emeka Obi"]),
];

type ExpenseSeed = [title: string, category: string, amount: number, vendor: string, days: number];

const ADIRE_EXPENSES: ExpenseSeed[] = [
  ["Studio rent — monthly", "Rent", 380000, "Adeola Properties", 12],
  ["Team salaries", "Salaries", 620000, "Payroll", 20],
  ["Diesel and generator servicing", "Utilities", 85000, "Total Energies", 4],
  ["Fabric restock — adire", "Inventory Purchase", 420000, "Abeokuta Weavers Co-op", 26],
  ["Instagram ad campaign", "Marketing", 120000, "Meta Platforms", 9],
  ["Courier and dispatch", "Logistics", 96000, "GIG Logistics", 2],
  ["Packaging boxes and tissue", "Packaging", 65000, "Packaging Hub Lagos", 31],
  ["Internet subscription", "Utilities", 45000, "MTN Business", 17],
  ["Photoshoot — new arrivals", "Marketing", 90000, "Lens & Light Studio", 45],
  ["Sewing machine servicing", "Utilities", 68000, "Bernina Lagos", 58],
  ["Studio rent — previous month", "Rent", 380000, "Adeola Properties", 42],
  ["Aso-oke supplier deposit", "Inventory Purchase", 180000, "Ilorin Weavers Guild", 66],
];

const ZURI_EXPENSES: ExpenseSeed[] = [
  ["Shop rent — monthly", "Rent", 280000, "Allen Plaza Management", 10],
  ["Sales rep salaries", "Salaries", 340000, "Payroll", 18],
  ["Stock purchase — audio", "Inventory Purchase", 620000, "Shenzhen Supply Co.", 24],
  ["Radio advert", "Marketing", 150000, "Wazobia FM", 35],
  ["Delivery bikes servicing", "Logistics", 72000, "Okada Fleet Services", 6],
];

function buildExpenses(
  businessId: string,
  seeds: ExpenseSeed[],
  recordedBy: string,
  prefix: string,
): StoredExpense[] {
  return seeds.map(([title, category, amount, vendor, days], index) => ({
    id: `exp-${prefix}-${index + 1}`,
    businessId,
    reference: `${prefix.toUpperCase()}-${1200 + index}`,
    title,
    category,
    amount,
    vendor,
    date: daysAgo(days, 11),
    paymentMethod: METHODS[index % METHODS.length],
    description: "",
    recordedBy,
  }));
}

export const mockExpenses: StoredExpense[] = [
  ...buildExpenses("biz-adire", ADIRE_EXPENSES, "Fatima Bello", "adire"),
  ...buildExpenses("biz-zuri", ZURI_EXPENSES, "Emeka Obi", "zuri"),
];

const ADIRE_STAFF: [string, string, string, string, string][] = [
  ["Adaeze Balogun", "adaeze@adireandco.com", "OWNER", "ACTIVE", "+234 802 415 8890"],
  ["Emeka Obi", "emeka@adireandco.com", "ADMIN", "ACTIVE", "+234 803 118 7742"],
  ["Fatima Bello", "fatima@adireandco.com", "ACCOUNTANT", "ACTIVE", "+234 806 221 9981"],
  ["Kelechi Nnamdi", "kelechi@adireandco.com", "STAFF", "ACTIVE", "+234 810 335 7712"],
  ["Sade Ogunleye", "sade@adireandco.com", "STAFF", "INVITED", "+234 802 991 3307"],
  ["Ibrahim Musa", "ibrahim@adireandco.com", "STAFF", "SUSPENDED", "+234 815 224 6608"],
];

const ZURI_STAFF: [string, string, string, string, string][] = [
  ["Emeka Obi", "emeka@zurielectronics.ng", "ADMIN", "ACTIVE", "+234 803 118 7742"],
  ["Halima Sule", "halima@zurielectronics.ng", "ACCOUNTANT", "ACTIVE", "+234 810 224 9931"],
  ["Chinedu Okoro", "chinedu@zurielectronics.ng", "STAFF", "ACTIVE", "+234 805 771 4420"],
  ["Folake Ajayi", "folake@zurielectronics.ng", "STAFF", "INVITED", "+234 813 118 7742"],
];

function buildStaff(
  rows: [string, string, string, string, string][],
  businessId: string,
): StoredStaff[] {
  return rows.map(([name, email, role, status, phone], index) => ({
    id: `stf-${businessId.slice(-4)}-${index + 1}`,
    businessId,
    name,
    email,
    phone,
    role: role as StoredStaff["role"],
    status: status as StoredStaff["status"],
    joinedAt: daysAgo(320 - index * 40),
  }));
}

export const mockStaff: StoredStaff[] = [
  ...buildStaff(ADIRE_STAFF, "biz-adire"),
  ...buildStaff(ZURI_STAFF, "biz-zuri"),
];

/* Customer aggregates are derived from their sales so lists, detail pages and
   the dashboard stay consistent after a new sale is recorded. */
export function syncCustomerTotals(sales: StoredSale[], customers: StoredCustomer[]) {
  for (const customer of customers) {
    const mine = sales.filter((sale) => sale.customerId === customer.id);
    customer.orders = mine.length;
    customer.totalSpent = mine.reduce((sum, sale) => sum + sale.total, 0);
    customer.outstanding = mine.reduce((sum, sale) => sum + Math.max(sale.total - sale.amountPaid, 0), 0);
    customer.lastPurchaseAt = mine
      .map((sale) => sale.createdAt)
      .sort()
      .at(-1);
  }
}

syncCustomerTotals(mockSales, mockCustomers);
