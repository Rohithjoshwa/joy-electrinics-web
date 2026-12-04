import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { buildGoogleMapsUrl } from "@/lib/data/business-defaults";
import { assertSameOrigin } from "@/lib/security/csrf";
import { requireAdminApi } from "@/lib/supabase/require-admin";
import { indianMobileSchema } from "@/lib/validation/schemas";

const settingsUpdateSchema = z.object({
  site: z
    .object({
      business_name: z.string().trim().min(2).max(120),
      tagline: z.string().trim().min(2).max(200),
      description: z.string().trim().min(5).max(1000),
      primary_phone: indianMobileSchema,
      secondary_phone: indianMobileSchema,
      whatsapp_number: indianMobileSchema,
      notify_number: indianMobileSchema,
      address: z.string().trim().min(5).max(300),
      maps_url: z.string().trim().url().optional().or(z.literal("")),
      opening_hours: z
        .array(
          z.object({
            day: z.string().trim().min(1),
            hours: z.string().trim(),
            closed: z.boolean().optional(),
          })
        )
        .default([]),
      social_links: z
        .object({
          facebook: z.string().trim().optional(),
          instagram: z.string().trim().optional(),
          youtube: z.string().trim().optional(),
        })
        .default({}),
      logo_url: z.string().trim().optional().nullable(),
      product_categories: z.array(z.string().trim().min(1)).optional(),
    })
    .optional(),
  expert: z
    .object({
      name: z.string().trim().min(2).max(120),
      years_experience: z.string().trim().min(1).max(60),
      role_title: z.string().trim().min(2).max(160),
      bio: z.string().trim().max(1000),
      experience_items: z.array(z.string().trim().min(1)),
      photo_url: z.string().trim().optional().nullable(),
    })
    .optional(),
});

export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings payload." },
      { status: 400 }
    );
  }

  if (parsed.data.site) {
    const s = parsed.data.site;
    const { error } = await auth.adminClient
      .from("site_settings")
      .upsert({
        id: 1,
        business_name: s.business_name,
        tagline: s.tagline,
        description: s.description,
        primary_phone: s.primary_phone,
        secondary_phone: s.secondary_phone,
        whatsapp_number: s.whatsapp_number,
        notify_number: s.notify_number,
        address: s.address,
        maps_url: s.maps_url || buildGoogleMapsUrl(s.address),
        opening_hours: s.opening_hours,
        social_links: s.social_links,
        logo_url: s.logo_url || null,
        ...(s.product_categories ? { product_categories: s.product_categories } : {}),
      });
    if (error) {
      return NextResponse.json({ error: "Failed to save site settings." }, { status: 500 });
    }
  }

  if (parsed.data.expert) {
    const ex = parsed.data.expert;
    const { error } = await auth.adminClient.from("expert_profile").upsert({
      id: 1,
      name: ex.name,
      years_experience: ex.years_experience,
      role_title: ex.role_title,
      bio: ex.bio,
      experience_items: ex.experience_items,
      photo_url: ex.photo_url || null,
    });
    if (error) {
      return NextResponse.json({ error: "Failed to save expert profile." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
