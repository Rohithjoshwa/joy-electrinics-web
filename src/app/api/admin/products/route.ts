import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { validateImageUpload } from "@/lib/security/upload";
import { requireAdminApi } from "@/lib/supabase/require-admin";
import { productSchema } from "@/lib/validation/schemas";

async function parseProductFormOrJson(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";
  let raw: Record<string, unknown> = {};
  let file: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const fd = await request.formData();
    for (const [k, v] of fd.entries()) {
      if (k === "image" && v instanceof File && v.size > 0) {
        file = v;
      } else if (typeof v === "string") {
        raw[k] = k === "is_active" ? v === "true" : v;
      }
    }
  } else {
    raw = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  }
  return { raw, file };
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { raw, file } = await parseProductFormOrJson(request);
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data." },
      { status: 400 }
    );
  }

  let imageUrl = parsed.data.image_url || null;
  if (file) {
    const validated = await validateImageUpload(file);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }
    const path = `products/${crypto.randomUUID()}.${validated.data.extension}`;
    const { error: upErr } = await auth.adminClient.storage
      .from("product-images")
      .upload(path, validated.data.buffer, {
        contentType: validated.data.mimeType,
        upsert: false,
      });
    if (upErr) {
      return NextResponse.json({ error: "Product image upload failed." }, { status: 500 });
    }
    const { data: pub } = auth.adminClient.storage
      .from("product-images")
      .getPublicUrl(path);
    imageUrl = pub.publicUrl;
  }

  const { data, error } = await auth.adminClient
    .from("products")
    .insert({
      name: parsed.data.name,
      category: parsed.data.category,
      description: parsed.data.description,
      price: parsed.data.price ?? null,
      availability: parsed.data.availability,
      image_url: imageUrl,
      is_active: parsed.data.is_active,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }

  return NextResponse.json({ product: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { raw, file } = await parseProductFormOrJson(request);
  const id = typeof raw.id === "string" ? raw.id : "";
  if (!id) {
    return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
  }

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data." },
      { status: 400 }
    );
  }

  let imageUrl = parsed.data.image_url || undefined;
  if (file) {
    const validated = await validateImageUpload(file);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }
    const path = `products/${crypto.randomUUID()}.${validated.data.extension}`;
    const { error: upErr } = await auth.adminClient.storage
      .from("product-images")
      .upload(path, validated.data.buffer, {
        contentType: validated.data.mimeType,
        upsert: false,
      });
    if (upErr) {
      return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
    }
    const { data: pub } = auth.adminClient.storage
      .from("product-images")
      .getPublicUrl(path);
    imageUrl = pub.publicUrl;
  }

  const updateData: Record<string, unknown> = {
    name: parsed.data.name,
    category: parsed.data.category,
    description: parsed.data.description,
    price: parsed.data.price ?? null,
    availability: parsed.data.availability,
    is_active: parsed.data.is_active,
  };
  if (imageUrl !== undefined) updateData.image_url = imageUrl;

  const { data, error } = await auth.adminClient
    .from("products")
    .update(updateData)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }

  return NextResponse.json({ product: data });
}

export async function DELETE(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = request.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
  }

  const { error } = await auth.adminClient.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
