import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ImageIcon, Save } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { ProductThumb } from "@/components/products/ProductThumb";
import { useFetch } from "@/hooks/useFetch";
import { useToast } from "@/contexts/ToastContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { productService } from "@/services/productService";
import type { Product } from "@/types";

interface FormState {
  name: string;
  sku: string;
  category: string;
  description: string;
  costPrice: string;
  sellingPrice: string;
  quantity: string;
  reorderLevel: string;
  imageUrl: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  sku: "",
  category: "",
  description: "",
  costPrice: "",
  sellingPrice: "",
  quantity: "0",
  reorderLevel: "0",
  imageUrl: "",
};

type Errors = Partial<Record<keyof FormState, string>>;

export default function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { currentBusiness } = useBusiness();
  const { push } = useToast();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const { data: product } = useFetch(
    () => (isEdit && id ? productService.get(id) : Promise.resolve(null)),
    [currentBusiness?.id, id],
  );

  const { data: categories } = useFetch(() => productService.categories(), [currentBusiness?.id]);

  useEffect(() => {
    if (!product) return;
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      description: product.description ?? "",
      costPrice: String(product.costPrice),
      sellingPrice: String(product.sellingPrice),
      quantity: String(product.quantity),
      reorderLevel: String(product.reorderLevel),
      imageUrl: product.imageUrl ?? "",
    });
  }, [product]);

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setField("imageUrl", String(reader.result));
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next: Errors = {};
    if (!form.name.trim()) next.name = "Product name is required";
    if (!form.sku.trim()) next.sku = "SKU is required";
    const costPrice = Number(form.costPrice);
    if (form.costPrice === "" || Number.isNaN(costPrice) || costPrice < 0)
      next.costPrice = "Enter a valid cost price";
    const sellingPrice = Number(form.sellingPrice);
    if (form.sellingPrice === "" || Number.isNaN(sellingPrice) || sellingPrice <= 0)
      next.sellingPrice = "Selling price must be greater than zero";
    const quantity = Number(form.quantity);
    if (form.quantity === "" || Number.isNaN(quantity) || quantity < 0)
      next.quantity = "Quantity cannot be negative";
    const reorderLevel = Number(form.reorderLevel || "0");
    if (Number.isNaN(reorderLevel) || reorderLevel < 0)
      next.reorderLevel = "Reorder level cannot be negative";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const payload: Omit<Product, "id" | "createdAt" | "updatedAt"> = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      description: form.description.trim(),
      costPrice: Number(form.costPrice),
      sellingPrice: Number(form.sellingPrice),
      quantity: Number(form.quantity),
      reorderLevel: Number(form.reorderLevel || "0"),
      imageUrl: form.imageUrl.trim() || undefined,
    };
    try {
      if (isEdit && id) {
        await productService.update(id, payload);
        push({ title: "Product updated", description: `${payload.name} was saved.`, variant: "success" });
        navigate(`/products/${id}`);
      } else {
        const created = await productService.create(payload);
        push({ title: "Product created", description: `${payload.name} was added.`, variant: "success" });
        navigate(created?.id ? `/products/${created.id}` : "/products");
      }
    } catch {
      push({
        title: isEdit ? "Could not update product" : "Could not create product",
        description: "Please try again.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions = Array.from(new Set([...(categories ?? []), form.category].filter(Boolean)));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={isEdit ? "Edit product" : "New product"}
        title={isEdit ? product?.name ?? "Edit product" : "Add product"}
        description={
          isEdit
            ? "Update the product details, pricing and stock levels."
            : "Add an item to your catalogue to start selling it."
        }
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Product details</CardTitle>
            <CardDescription>How this item appears in your catalogue.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" htmlFor="name" error={errors.name} required>
              <Input id="name" value={form.name} error={Boolean(errors.name)}
                onChange={(event) => setField("name", event.target.value)} placeholder="e.g. Stainless steel flask" />
            </Field>
            <Field label="SKU" htmlFor="sku" error={errors.sku} required>
              <Input id="sku" value={form.sku} error={Boolean(errors.sku)}
                onChange={(event) => setField("sku", event.target.value)} placeholder="e.g. FLASK-001" />
            </Field>
            <Field label="Category" htmlFor="category">
              <Select
                id="category"
                value={form.category}
                onChange={(event) => setField("category", event.target.value)}
              >
                <option value="">Select a category</option>
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Description" htmlFor="description" className="sm:col-span-2">
              <Textarea
                id="description"
                value={form.description}
                onChange={(event) => setField("description", event.target.value)}
                placeholder="Optional notes about this product…"
              />
            </Field>
            <Field
              label="Image URL"
              htmlFor="imageUrl"
              hint="Paste a URL or upload an image to preview it."
              className="sm:col-span-2"
            >
              <div className="flex flex-wrap items-center gap-3">
                <ProductThumb name={form.name || "New product"} imageUrl={form.imageUrl || undefined} size="lg" />
                <div className="flex-1 space-y-2">
                  <Input
                    id="imageUrl"
                    value={form.imageUrl}
                    icon={<ImageIcon className="h-4 w-4" />}
                    onChange={(event) => setField("imageUrl", event.target.value)}
                    placeholder="https://example.com/image.png"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    aria-label="Upload product image"
                    className="block w-full text-xs text-ink-500 file:mr-3 file:rounded-lg file:border-0 file:bg-ink-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink-700 hover:file:bg-ink-200/70"
                  />
                </div>
              </div>
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pricing &amp; stock</CardTitle>
            <CardDescription>Set your margins and how much you have on hand.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Cost price" htmlFor="costPrice" error={errors.costPrice} required>
              <Input id="costPrice" type="number" min={0} step="0.01" value={form.costPrice}
                error={Boolean(errors.costPrice)} onChange={(event) => setField("costPrice", event.target.value)} placeholder="0.00" />
            </Field>
            <Field label="Selling price" htmlFor="sellingPrice" error={errors.sellingPrice} required>
              <Input id="sellingPrice" type="number" min={0} step="0.01" value={form.sellingPrice}
                error={Boolean(errors.sellingPrice)} onChange={(event) => setField("sellingPrice", event.target.value)} placeholder="0.00" />
            </Field>
            <Field label="Quantity in stock" htmlFor="quantity" error={errors.quantity} required>
              <Input id="quantity" type="number" min={0} value={form.quantity} error={Boolean(errors.quantity)}
                onChange={(event) => setField("quantity", event.target.value)} />
            </Field>
            <Field label="Reorder level" htmlFor="reorderLevel" error={errors.reorderLevel} hint="You'll get a low-stock alert at this level.">
              <Input id="reorderLevel" type="number" min={0} value={form.reorderLevel}
                error={Boolean(errors.reorderLevel)} onChange={(event) => setField("reorderLevel", event.target.value)} />
            </Field>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting} leftIcon={<Save className="h-4 w-4" />}>
            {isEdit ? "Save changes" : "Create product"}
          </Button>
        </div>
      </form>
    </div>
  );
}
