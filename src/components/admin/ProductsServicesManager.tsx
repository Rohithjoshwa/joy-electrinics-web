"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import { PRODUCT_CATEGORIES } from "@/lib/data/business-defaults";
import type {
  ProductAvailability,
  ProductCategory,
  ProductItem,
  ServiceItem,
} from "@/types/database";

const AVAILABILITIES: ProductAvailability[] = [
  "Available at store",
  "Limited stock",
  "Order on request",
  "Out of stock",
];

const SERVICE_ICONS = [
  "Tv",
  "Monitor",
  "Wifi",
  "Sliders",
  "Zap",
  "Wrench",
  "Music",
  "Speaker",
  "Cpu",
  "ShieldCheck",
];

export function ProductsServicesManager({
  initialProducts,
  initialServices,
}: {
  initialProducts: ProductItem[];
  initialServices: ServiceItem[];
}) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"products" | "services">("products");

  // Products state
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState<ProductCategory>("Televisions");
  const [pDescription, setPDescription] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pAvailability, setPAvailability] =
    useState<ProductAvailability>("Available at store");
  const [pImageFile, setPImageFile] = useState<File | null>(null);
  const [pActive, setPActive] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteProduct, setDeleteProduct] = useState<ProductItem | null>(null);

  // Services state
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [sEditingId, setSEditingId] = useState<string | null>(null);
  const [sName, setSName] = useState("");
  const [sIcon, setSIcon] = useState("Tv");
  const [sDescription, setSDescription] = useState("");
  const [sActive, setSActive] = useState(true);
  const [savingService, setSavingService] = useState(false);
  const [deleteService, setDeleteService] = useState<ServiceItem | null>(null);

  function resetProductForm() {
    setEditingId(null);
    setPName("");
    setPCategory("Televisions");
    setPDescription("");
    setPPrice("");
    setPAvailability("Available at store");
    setPImageFile(null);
    setPActive(true);
  }

  function startEditProduct(p: ProductItem) {
    setEditingId(p.id);
    setPName(p.name);
    setPCategory(p.category);
    setPDescription(p.description);
    setPPrice(p.price !== null && p.price !== undefined ? String(p.price) : "");
    setPAvailability(p.availability);
    setPActive(p.is_active);
    setPImageFile(null);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const fd = new FormData();
      if (editingId) fd.append("id", editingId);
      fd.append("name", pName);
      fd.append("category", pCategory);
      fd.append("description", pDescription);
      fd.append("price", pPrice);
      fd.append("availability", pAvailability);
      fd.append("is_active", String(pActive));
      if (pImageFile) fd.append("image", pImageFile);

      const res = await fetch("/api/admin/products", {
        method: editingId ? "PATCH" : "POST",
        body: fd,
      });
      const json = (await res.json().catch(() => ({}))) as {
        product?: ProductItem;
        error?: string;
      };
      if (!res.ok || !json.product) {
        showToast({
          title: "Product save failed",
          description: json.error || "Check product fields.",
          type: "error",
        });
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((item) => (item.id === json.product!.id ? json.product! : item))
        );
      } else {
        setProducts((prev) => [json.product!, ...prev]);
      }
      resetProductForm();
      showToast({ title: "Product saved", type: "success" });
    } finally {
      setSavingProduct(false);
    }
  }

  async function confirmDeleteProduct() {
    if (!deleteProduct) return;
    const res = await fetch(`/api/admin/products?id=${deleteProduct.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== deleteProduct.id));
      showToast({ title: "Product deleted", type: "info" });
    }
    setDeleteProduct(null);
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    setSavingService(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: sEditingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(sEditingId ? { id: sEditingId } : {}),
          name: sName,
          icon_name: sIcon,
          description: sDescription,
          sort_order: sEditingId
            ? services.find((s) => s.id === sEditingId)?.sort_order || 0
            : services.length + 1,
          is_active: sActive,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        service?: ServiceItem;
        error?: string;
      };
      if (!res.ok || !json.service) {
        showToast({
          title: "Service save failed",
          description: json.error || "Check fields.",
          type: "error",
        });
        return;
      }
      if (sEditingId) {
        setServices((prev) =>
          prev.map((item) => (item.id === json.service!.id ? json.service! : item))
        );
      } else {
        setServices((prev) => [...prev, json.service!]);
      }
      setSEditingId(null);
      setSName("");
      setSDescription("");
      setSIcon("Tv");
      setSActive(true);
      showToast({ title: "Service saved", type: "success" });
    } finally {
      setSavingService(false);
    }
  }

  async function moveService(index: number, delta: -1 | 1) {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= services.length) return;
    const current = services[index];
    const swap = services[targetIdx];

    const updated = [...services];
    updated[index] = { ...swap, sort_order: current.sort_order };
    updated[targetIdx] = { ...current, sort_order: swap.sort_order };
    setServices(updated);

    await Promise.all([
      fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: current.id, sort_order: swap.sort_order }),
      }),
      fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: swap.id, sort_order: current.sort_order }),
      }),
    ]);
  }

  async function confirmDeleteService() {
    if (!deleteService) return;
    const res = await fetch(`/api/admin/services?id=${deleteService.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== deleteService.id));
      showToast({ title: "Service deleted", type: "info" });
    }
    setDeleteService(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("products")}
          className={`rounded-full px-4 py-2 text-xs font-medium ${
            tab === "products"
              ? "bg-[var(--text)] text-[var(--bg)]"
              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
          }`}
        >
          Products ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("services")}
          className={`rounded-full px-4 py-2 text-xs font-medium ${
            tab === "services"
              ? "bg-[var(--text)] text-[var(--bg)]"
              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
          }`}
        >
          Services ({services.length})
        </button>
      </div>

      {tab === "products" ? (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <form
            onSubmit={handleSaveProduct}
            className="h-fit space-y-3 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <h3 className="text-base font-semibold text-[var(--text)]">
              {editingId ? "Edit Product" : "Add Product"}
            </h3>

            <div>
              <label className="block text-xs font-medium">Name *</label>
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium">Category *</label>
              <select
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium">Price (₹ optional)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Availability</label>
                <select
                  value={pAvailability}
                  onChange={(e) =>
                    setPAvailability(e.target.value as ProductAvailability)
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                >
                  {AVAILABILITIES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium">Description *</label>
              <textarea
                rows={3}
                required
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium">
                Product Image (JPG/PNG/WEBP, max 5 MB)
              </label>
              <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--muted)]">
                <Upload className="h-3.5 w-3.5" />
                <span className="truncate">
                  {pImageFile ? pImageFile.name : "Upload product photo"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setPImageFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={pActive}
                onChange={(e) => setPActive(e.target.checked)}
              />
              Visible on public /products page
            </label>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={savingProduct}
                className="apple-pill-btn flex-1 py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                {savingProduct
                  ? "Saving..."
                  : editingId
                    ? "Update Product"
                    : "Add Product"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="rounded-full border border-[var(--border)] px-3 py-2 text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            {products.length === 0 ? (
              <EmptyState
                title="No products added yet"
                description="Use the form to add Televisions, Smart TVs, Speakers, Home Theatre Systems, Audio Systems, or Accessories."
              />
            ) : (
              products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[var(--accent)]">
                        {p.category}
                      </span>
                      <span className="text-[var(--muted)]">· {p.availability}</span>
                      {!p.is_active && (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-500">
                          Hidden
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-[var(--text)]">
                      {p.name}
                    </h4>
                    <p className="text-xs text-[var(--muted)]">
                      {p.price !== null && p.price !== undefined
                        ? `₹${Number(p.price).toLocaleString("en-IN")}`
                        : "Price on enquiry"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditProduct(p)}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteProduct(p)}
                      aria-label={`Delete ${p.name}`}
                      className="rounded-full border border-red-500/30 p-1.5 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <form
            onSubmit={handleSaveService}
            className="h-fit space-y-3 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <h3 className="text-base font-semibold text-[var(--text)]">
              {sEditingId ? "Edit Service" : "Add Service"}
            </h3>
            <div>
              <label className="block text-xs font-medium">Service Name *</label>
              <input
                type="text"
                required
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">Icon</label>
              <select
                value={sIcon}
                onChange={(e) => setSIcon(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              >
                {SERVICE_ICONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium">Description *</label>
              <textarea
                rows={3}
                required
                value={sDescription}
                onChange={(e) => setSDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={sActive}
                onChange={(e) => setSActive(e.target.checked)}
              />
              Active on public /services page
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingService}
                className="apple-pill-btn flex-1 py-2 text-xs"
              >
                {savingService
                  ? "Saving..."
                  : sEditingId
                    ? "Update Service"
                    : "Add Service"}
              </button>
              {sEditingId && (
                <button
                  type="button"
                  onClick={() => {
                    setSEditingId(null);
                    setSName("");
                    setSDescription("");
                  }}
                  className="rounded-full border border-[var(--border)] px-3 py-2 text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2.5">
            {services.map((s, idx) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-[var(--text)]">
                    {s.name}
                  </h4>
                  <p className="text-xs text-[var(--muted)]">{s.description}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveService(idx, -1)}
                    aria-label="Move up"
                    className="rounded-full border border-[var(--border)] p-1.5 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === services.length - 1}
                    onClick={() => moveService(idx, 1)}
                    aria-label="Move down"
                    className="rounded-full border border-[var(--border)] p-1.5 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSEditingId(s.id);
                      setSName(s.name);
                      setSIcon(s.icon_name);
                      setSDescription(s.description);
                      setSActive(s.is_active);
                    }}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteService(s)}
                    aria-label={`Delete ${s.name}`}
                    className="rounded-full border border-red-500/30 p-1.5 text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteProduct)}
        title="Delete Product?"
        description={`Remove "${deleteProduct?.name}" from the catalog?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDeleteProduct}
        onCancel={() => setDeleteProduct(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteService)}
        title="Delete Service?"
        description={`Remove "${deleteService?.name}" from services?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDeleteService}
        onCancel={() => setDeleteService(null)}
      />
    </div>
  );
}
