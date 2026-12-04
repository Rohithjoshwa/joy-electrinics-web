"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { MessageCircle, Package, Search } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { buildWhatsAppHref } from "@/lib/data/business-defaults";
import type { ProductItem } from "@/types/database";

interface ProductCatalogProps {
  products: ProductItem[];
  categories: string[];
  whatsappNumber: string;
  initialCategory?: string;
}

export function ProductCatalog({
  products,
  categories,
  whatsappNumber,
  initialCategory = "All",
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categories.includes(initialCategory) ? initialCategory : "All"
  );
  const [query, setQuery] = useState("");
  const [enquiringId, setEnquiringId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((item) => {
      const catMatch =
        selectedCategory === "All" || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, selectedCategory, query]);

  async function handleEnquire(product: ProductItem) {
    setEnquiringId(product.id);
    try {
      await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          product_name: product.name,
          category: product.category,
        }),
      });
    } catch {
      // Do not block customer from opening WhatsApp enquiry
    } finally {
      setEnquiringId(null);
    }

    const msg = `Hello JOY ELECTRONICS, I would like to enquire about: ${product.name} (${product.category}). Please share availability and pricing.`;
    window.open(
      buildWhatsAppHref(whatsappNumber, msg),
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div>
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
          {["All", ...categories].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-[var(--text)] text-[var(--bg)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--muted)]"
          />
        </div>
      </div>

      {/* Product Grid or Honest Empty State */}
      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            icon="inbox"
            title={
              products.length === 0
                ? "No products published yet"
                : "No matching products found"
            }
            description={
              products.length === 0
                ? "Our store catalog is updated by the owner in Admin. Call or WhatsApp us directly for TV, speaker, and audio system availability."
                : "Try clearing your search or selecting another category."
            }
            actionHref={
              products.length === 0
                ? buildWhatsAppHref(
                    whatsappNumber,
                    "Hello JOY ELECTRONICS, I would like to ask about TV and audio products in stock."
                  )
                : undefined
            }
            actionLabel={products.length === 0 ? "Enquire on WhatsApp" : undefined}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <article
                key={product.id}
                className="flex flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div>
                  <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl bg-[var(--bg)]">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover"
                      />
                    ) : (
                      <Package
                        className="h-10 w-10 text-[var(--muted)]"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--accent)]">
                      {product.category}
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                      {product.availability}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-semibold tracking-tight text-[var(--text)]">
                    {product.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                    {product.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                  <div className="text-sm font-semibold text-[var(--text)]">
                    {product.price !== null && product.price !== undefined
                      ? `₹${Number(product.price).toLocaleString("en-IN")}`
                      : "Price on enquiry"}
                  </div>
                  <button
                    type="button"
                    disabled={enquiringId === product.id}
                    onClick={() => handleEnquire(product)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#128C7E] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0f7a6e] disabled:opacity-60"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Enquire
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
