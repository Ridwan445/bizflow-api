import type { Paginated, Product } from "@/types";
import { stockStatus } from "@/utils/format";
import { USE_MOCK_API, api, mockLatency } from "./api";
import { logActivity, makeId, matches, mockDb, paginate, persist, scopedProducts } from "./mockDb";

export interface ProductListParams {
  search?: string;
  category?: string;
  stock?: "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  page?: number;
  pageSize?: number;
}

export type NewProduct = Omit<Product, "id" | "createdAt" | "updatedAt">;

export const productService = {
  async list({ search = "", category = "ALL", stock = "ALL", page = 1, pageSize = 8 }: ProductListParams = {}) {
    if (USE_MOCK_API) {
      await mockLatency(300);
      const rows = scopedProducts()
        .filter((product) => matches(product.name, search) || matches(product.sku, search))
        .filter((product) => category === "ALL" || product.category === category)
        .filter((product) => (stock === "ALL" ? true : stockStatus(product.quantity, product.reorderLevel) === stock))
        .sort((a, b) => a.name.localeCompare(b.name));
      return paginate(rows, page, pageSize);
    }
    return api.get<Paginated<Product>>("/products", { search, category, stock, page, pageSize });
  },

  async categories() {
    if (USE_MOCK_API) {
      await mockLatency(120);
      return Array.from(new Set(scopedProducts().map((product) => product.category))).sort();
    }
    return api.get<string[]>("/products/categories");
  },

  async options() {
    if (USE_MOCK_API) {
      await mockLatency(120);
      return scopedProducts()
        .filter((product) => product.quantity > 0)
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.sellingPrice,
          quantity: product.quantity,
          sku: product.sku,
        }));
    }
    return api.get<{ id: string; name: string; price: number; quantity: number; sku: string }[]>(
      "/products/options",
    );
  },

  async get(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(240);
      const product = mockDb.products.find((item) => item.id === id);
      if (!product) throw new Error("Product not found");
      return product;
    }
    return api.get<Product>(`/products/${id}`);
  },

  async create(input: Omit<Product, "id" | "createdAt" | "updatedAt">) {
    if (USE_MOCK_API) {
      await mockLatency(450);
      const now = new Date().toISOString();
      const product = {
        ...input,
        id: makeId("prd"),
        businessId: mockDb.activeBusinessId,
        createdAt: now,
        updatedAt: now,
      };
      mockDb.products.unshift(product);
      logActivity({
        type: "PRODUCT",
        title: `Product added: ${product.name}`,
        description: `${product.quantity} in stock · ${product.sku}`,
      });
      persist();
      return product;
    }
    return api.post<Product>("/products", input);
  },

  async update(id: string, patch: Partial<Product>) {
    if (USE_MOCK_API) {
      await mockLatency(430);
      const product = mockDb.products.find((item) => item.id === id);
      if (!product) throw new Error("Product not found");
      Object.assign(product, patch, { updatedAt: new Date().toISOString() });
      persist();
      return product;
    }
    return api.put<Product>(`/products/${id}`, patch);
  },

  async remove(id: string) {
    if (USE_MOCK_API) {
      await mockLatency(350);
      mockDb.products = mockDb.products.filter((item) => item.id !== id);
      persist();
      return { success: true };
    }
    return api.delete<{ success: boolean }>(`/products/${id}`);
  },

  async adjustStock(id: string, quantity: number, mode: "SET" | "ADD" | "REMOVE") {
    if (USE_MOCK_API) {
      await mockLatency(320);
      const product = mockDb.products.find((item) => item.id === id);
      if (!product) throw new Error("Product not found");
      const next =
        mode === "SET" ? quantity : mode === "ADD" ? product.quantity + quantity : product.quantity - quantity;
      if (next < 0) throw new Error("Stock cannot go below zero");
      product.quantity = next;
      product.updatedAt = new Date().toISOString();
      logActivity({
        type: "STOCK",
        title: `Stock updated: ${product.name}`,
        description: `${product.quantity} in stock`,
      });
      persist();
      return product;
    }
    return api.patch<Product>(`/products/${id}/stock`, { quantity, mode });
  },

  async lowStock() {
    if (USE_MOCK_API) {
      await mockLatency(200);
      return scopedProducts()
        .filter((product) => product.quantity <= product.reorderLevel)
        .sort((a, b) => a.quantity - b.quantity);
    }
    return api.get<Product[]>("/products/low-stock");
  },
};

export type { Product };
