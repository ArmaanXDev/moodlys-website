import type { Metadata } from "next";
import Link from "next/link";
import { LoginButtons } from "@/components/auth/LoginButtons";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to your ${siteConfig.name} account to view orders.`,
};

type PageProps = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const { next, error } = await searchParams;
  const redirectTo = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  return (
    <div className="container-wide py-16 sm:py-24">
      <p className="eyebrow">Account</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">Sign in to MOODLYS</h1>
      <p className="mt-4 max-w-lg text-sm leading-7 text-ink/70">
        View orders linked to your account. Checkout still works without signing in — guest orders
        won&apos;t appear here unless you were logged in when you placed them.
      </p>
      <div className="mt-10 max-w-md border border-cocoa/10 bg-white/50 p-6 sm:p-8">
        {error === "auth_callback" ? (
          <p className="mb-4 text-sm text-red-800" role="alert">
            Sign-in could not be completed. Try again or check Supabase redirect URLs.
          </p>
        ) : null}
        <LoginButtons redirectTo={redirectTo} />
      </div>
      <p className="mt-8 text-sm text-ink/55">
        <Link href="/shop" className="text-cocoa underline-offset-2 hover:underline">
          Continue shopping
        </Link>
      </p>
    </div>
  );
}
