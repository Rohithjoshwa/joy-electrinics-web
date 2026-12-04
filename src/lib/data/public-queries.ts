import {
  DEFAULT_EXPERT_PROFILE,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/data/business-defaults";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ExpertProfile,
  ProductItem,
  ReviewItem,
  ServiceItem,
  SiteSettings,
} from "@/types/database";

export async function getPublicSiteData(): Promise<{
  settings: SiteSettings;
  expert: ExpertProfile;
  services: ServiceItem[];
  dbConfigured: boolean;
}> {
  const dbConfigured = isSupabaseConfigured();
  if (!dbConfigured) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      expert: DEFAULT_EXPERT_PROFILE,
      services: DEFAULT_SERVICES,
      dbConfigured: false,
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return {
        settings: DEFAULT_SITE_SETTINGS,
        expert: DEFAULT_EXPERT_PROFILE,
        services: DEFAULT_SERVICES,
        dbConfigured: false,
      };
    }

    const [settingsRes, expertRes, servicesRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("expert_profile").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);

    return {
      settings: (settingsRes.data as SiteSettings | null) || DEFAULT_SITE_SETTINGS,
      expert: (expertRes.data as ExpertProfile | null) || DEFAULT_EXPERT_PROFILE,
      services:
        servicesRes.data && servicesRes.data.length > 0
          ? (servicesRes.data as ServiceItem[])
          : DEFAULT_SERVICES,
      dbConfigured: true,
    };
  } catch {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      expert: DEFAULT_EXPERT_PROFILE,
      services: DEFAULT_SERVICES,
      dbConfigured,
    };
  }
}

export async function getPublicProducts(): Promise<{
  products: ProductItem[];
  dbConfigured: boolean;
}> {
  const dbConfigured = isSupabaseConfigured();
  if (!dbConfigured) return { products: [], dbConfigured: false };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { products: [], dbConfigured: false };

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error || !data) return { products: [], dbConfigured: true };
    return { products: data as ProductItem[], dbConfigured: true };
  } catch {
    return { products: [], dbConfigured };
  }
}

export async function getApprovedReviews(): Promise<{
  reviews: ReviewItem[];
  averageRating: number | null;
  totalCount: number;
  dbConfigured: boolean;
}> {
  const dbConfigured = isSupabaseConfigured();
  if (!dbConfigured) {
    return { reviews: [], averageRating: null, totalCount: 0, dbConfigured: false };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { reviews: [], averageRating: null, totalCount: 0, dbConfigured: false };
    }

    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error || !data) {
      return { reviews: [], averageRating: null, totalCount: 0, dbConfigured: true };
    }

    const reviews = data as ReviewItem[];
    const totalCount = reviews.length;
    const averageRating =
      totalCount > 0
        ? Number(
            (
              reviews.reduce((sum, item) => sum + item.rating, 0) / totalCount
            ).toFixed(1)
          )
        : null;

    return { reviews, averageRating, totalCount, dbConfigured: true };
  } catch {
    return { reviews: [], averageRating: null, totalCount: 0, dbConfigured };
  }
}
