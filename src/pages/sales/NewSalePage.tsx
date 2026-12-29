import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Minus, Plus, ShoppingCart, Trash2, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { SearchInput } from "@/components/ui/SearchInput";
import { useFetch } from "@/hooks/useFetch";
import { useBusiness } from "@/contexts/BusinessContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { saleService } from "@/services/saleService";
import { customerService } from "@/services/customerService";
import { productService } from "@/services/productService";
import type { PaymentMethod } from "@/types";
import { cn, formatCurrency } from "@/utils/format";
import { can } from "@/utils/permissions";

type ProductOption = Awaited<ReturnType<typeof productService.options>>[number];

interface CartLine {
  productId: string;
  name: string;
  price: number;
  stock: number;
  quantity: number;
}

const PAYMENT_METHODS: PaymentMethod[] = ["Cash", "Transfer", "Card", "POS"];

export default function NewSalePage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const { currentBusiness } = useBusiness();
  const { user } = useAuth();
  const role = currentBusiness?.role ?? user?.role;
  const canAddCustomer = can(role, "customers:write");

  const { data: customers } = useFetch(() => customerService.options(), [currentBusiness?.id]);
  const { data: products } = useFetch(() => productService.options(), [currentBusiness?.id]);

  const [customerId, setCustomerId] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [stockError, setStockError] = useState<string | null>(null);
  const [discount, setDiscount] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [amountPaid, setAmountPaid] = useState("0");
  const [note, setNote] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    const rows = products ?? [];
    const matched = query
      ? rows.filter((p) => p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query))
      : rows;
    return matched.slice(0, 8);
  }, [products, productSearch]);

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const discountValue = Math.min(Number(discount) || 0, subtotal);
  const total = Math.max(subtotal - discountValue, 0);
  const balance = Math.max(total - (Number(amountPaid) || 0), 0);

  // Keep the amount paid in sync with the total until the cashier overrides it.
  useEffect(() => {
    setAmountPaid(String(total));
  }, [total]);

  const addProduct = (product: ProductOption) => {
    setValidationError(null);
    setStockError(null);
    setLines((current) => {
      const existing = current.find((line) => line.productId === product.id);
      if (existing && existing.quantity >= product.quantity) {
        setStockError(`Only ${product.quantity} units of ${product.name} are available`);
        return current;
      }
      if (!existing && product.quantity < 1) {
        setStockError(`${product.name} is out of stock`);
        return current;
      }
      return existing
        ? current.map((line) => (line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line))
        : [...current, { productId: product.id, name: product.name, price: product.price, stock: product.quantity, quantity: 1 }];
    });
  };

  const changeQuantity = (productId: string, delta: number) => {
    setStockError(null);
    setLines((current) =>
      current.flatMap((line) => {
        if (line.productId !== productId) return [line];
        const next = line.quantity + delta;
        if (next > line.stock) {
          setStockError(`Only ${line.stock} units of ${line.name} are available`);
          return [line];
        }
        return next < 1 ? [] : [{ ...line, quantity: next }];
      }),
    );
  };

  const removeLine = (productId: string) => {
    setStockError(null);
    setLines((current) => current.filter((line) => line.productId !== productId));
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    if (!customerId) return setValidationError("Choose a customer for this sale.");
    if (!lines.length) return setValidationError("Add at least one product to the sale.");
    setValidationError(null);
    setSaving(true);
    try {
      const sale = await saleService.create({
        customerId,
        items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
        discount: discountValue,
        paymentMethod,
        amountPaid: Math.max(Number(amountPaid) || 0, 0),
        note: note.trim() || undefined,
      });
      push({ title: "Sale recorded", description: `${sale.reference} was saved successfully.` });
      navigate(`/sales/${sale.id}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not record this sale");
    } finally {
      setSaving(false);
    }
  };

  const feedback = validationError ?? submitError;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Sales"
        title="New sale"
        description="Pick a customer, add products and record the payment."
        actions={<Button variant="secondary" onClick={() => navigate("/sales")}>Back to sales</Button>}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        {/* Left column: customer picker, product picker and cart */}
        <div className="space-y-5">
          <Card>
            <CardContent className="flex flex-wrap items-end justify-between gap-4 pt-5">
              <Field label="Customer" htmlFor="sale-customer" className="min-w-56 flex-1" error={validationError && !customerId ? validationError : undefined}>
                <Select
                  id="sale-customer"
                  value={customerId}
                  error={Boolean(validationError && !customerId)}
                  onChange={(event) => {
                    setCustomerId(event.target.value);
                    setValidationError(null);
                  }}
                >
                  <option value="">Select a customer…</option>
                  {(customers ?? []).length === 0 ? (
                    <option value="" disabled>
                      No customers yet — add one first
                    </option>
                  ) : null}
                  {(customers ?? []).map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} — {customer.outstanding > 0 ? `owes ${formatCurrency(customer.outstanding)}` : "no outstanding balance"}
                    </option>
                  ))}
                </Select>
              </Field>
              {canAddCustomer ? (
                <Link
                  to="/customers/new"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-brand-200 px-3.5 text-[13px] font-semibold text-brand-700 transition hover:bg-brand-50"
                >
                  <UserPlus className="h-3.5 w-3.5" /> New customer
                </Link>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <h3 className="text-base font-semibold text-ink-900">Products</h3>
              <p className="-mt-2 text-xs text-ink-500">Click a product to add it to the sale.</p>
              <SearchInput value={productSearch} onChange={setProductSearch} placeholder="Search by name or SKU…" />
              <ul className="divide-y divide-ink-100 rounded-xl border border-ink-200/70">
                {filteredProducts.length === 0 ? (
                  <li className="px-4 py-6 text-center text-xs text-ink-500">
                    {products?.length
                      ? "No products match this search."
                      : "No products yet. Add products to your catalogue before recording a sale."}
                  </li>
                ) : (
                  filteredProducts.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => addProduct(product)}
                        disabled={product.quantity < 1}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition",
                          product.quantity < 1 ? "cursor-not-allowed opacity-50" : "hover:bg-brand-50/60",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">{product.name}</p>
                          <p className="mt-0.5 text-xs text-ink-500">SKU {product.sku} · {product.quantity} in stock</p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-brand-600">{formatCurrency(product.price)}</span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <h3 className="text-base font-semibold text-ink-900">
                Cart <span className="ml-1 text-xs font-normal text-ink-500">{lines.length ? `${lines.length} item${lines.length > 1 ? "s" : ""}` : "empty"}</span>
              </h3>
              {lines.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <ShoppingCart className="h-6 w-6 text-ink-300" />
                  <p className="text-xs text-ink-500">Add products from the list above.</p>
                </div>
              ) : (
                <ul className="divide-y divide-ink-100">
                  {lines.map((line) => (
                    <li key={line.productId} className="flex items-center gap-3 py-3 first:pt-2 last:pb-0">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-900">{line.name}</p>
                        <p className="mt-0.5 text-xs text-ink-500">{formatCurrency(line.price)} each · {line.stock} in stock</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="secondary" size="icon" aria-label={`Decrease ${line.name}`} onClick={() => changeQuantity(line.productId, -1)}>
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <span className="w-8 text-center text-sm font-semibold text-ink-900">{line.quantity}</span>
                        <Button variant="secondary" size="icon" aria-label={`Increase ${line.name}`} onClick={() => changeQuantity(line.productId, 1)}>
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <span className="hidden w-24 text-right text-sm font-semibold text-ink-900 sm:block">{formatCurrency(line.price * line.quantity)}</span>
                      <Button variant="ghost" size="icon" aria-label={`Remove ${line.name}`} onClick={() => removeLine(line.productId)} className="text-ink-400 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {stockError ? (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {stockError}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* Right column: summary */}
        <Card className="h-fit lg:sticky lg:top-6">
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-ink-900">Summary</h3>
              <p className="text-xs text-ink-500">Discount, payment and balance for this sale.</p>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-500">Subtotal</span>
              <span className="font-semibold text-ink-900">{formatCurrency(subtotal)}</span>
            </div>
            <Field label="Discount" htmlFor="sale-discount" hint={`Cannot exceed the subtotal (${formatCurrency(subtotal)})`}>
              <Input
                id="sale-discount"
                type="number"
                min={0}
                max={subtotal}
                value={discount}
                onChange={(event) => {
                  const parsed = Number(event.target.value);
                  setDiscount(Number.isNaN(parsed) || parsed < 0 ? "0" : String(Math.min(parsed, subtotal)));
                }}
              />
            </Field>
            <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-sm">
              <span className="font-semibold text-ink-900">Total</span>
              <span className="text-base font-bold text-brand-600">{formatCurrency(total)}</span>
            </div>
            <Field label="Payment method" htmlFor="sale-method">
              <Select id="sale-method" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}>
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </Select>
            </Field>
            <Field label="Amount paid" htmlFor="sale-amount-paid" hint={`Balance due: ${formatCurrency(balance)}`}>
              <Input id="sale-amount-paid" type="number" min={0} value={amountPaid} onChange={(event) => setAmountPaid(event.target.value)} />
            </Field>
            <div className="flex items-center justify-between rounded-xl bg-ink-50 px-3.5 py-2.5 text-sm">
              <span className="text-ink-500">Balance due</span>
              <span className={cn("font-semibold", balance > 0 ? "text-amber-600" : "text-emerald-600")}>{formatCurrency(balance)}</span>
            </div>
            <Field label="Note" htmlFor="sale-note">
              <Textarea id="sale-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Anything worth remembering about this sale…" />
            </Field>
            {feedback ? (
              <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5" />
                {feedback}
              </p>
            ) : null}
            <Button fullWidth loading={saving} onClick={handleSubmit} leftIcon={<ShoppingCart className="h-4 w-4" />}>
              Record sale
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
