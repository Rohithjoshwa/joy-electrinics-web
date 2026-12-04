import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin } from "@/lib/security/csrf";
import { validateImageUpload } from "@/lib/security/upload";
import { requireAdminApi } from "@/lib/supabase/require-admin";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const fd = await request.formData();
  const file = fd.get("image");
  const folder = String(fd.get("folder") || "site").replace(/[^a-z0-9_-]/gi, "");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  const validated = await validateImageUpload(file);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const path = `${folder}/${crypto.randomUUID()}.${validated.data.extension}`;
  const { error } = await auth.adminClient.storage
    .from("product-images")
    .upload(path, validated.data.buffer, {
      contentType: validated.data.mimeType,
      upsert: false,
    });

  if (error) {
    return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
  }

  const { data } = auth.adminClient.storage
    .from("product-images")
    .getPublicUrl(path);

  return NextResponse.json({ url: data.publicUrl });
}
