import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/account/ProfileForm";
import { SignOutButton } from "@/components/account/SignOutButton";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/login?redirect=/profile&reason=not_configured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/profile");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login?redirect=/profile");
  }

  return (
    <div className="mx-auto max-w-[780px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            Profile.
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Update your saved contact details for faster service bookings.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/my-bookings" className="apple-link text-sm font-medium">
            My Bookings ›
          </Link>
          <SignOutButton />
        </div>
      </div>

      <div className="mt-8">
        <ProfileForm profile={profile as Profile} />
      </div>
    </div>
  );
}
