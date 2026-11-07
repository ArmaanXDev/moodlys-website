import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginButtons } from "@/components/auth/LoginButtons";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Optional Google sign-in for ${siteConfig.name}. You can shop and check out as a guest.`,
};

type PageProps = {
  searchParams: Promise<{ next?: string; error?: string; msg?: string }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const { next, error, msg } = await searchParams;
  const redirectTo = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  const supabase = await createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      redirect(redirectTo);
    }
  }

  return (
    <div className="container-wide py-16 sm:py-24">
      <div className="mx-auto max-w-md text-center">
        <p className="text-sm font-medium tracking-[0.12em] text-gold">Welcome to MOODLYS</p>
        <p className="eyebrow mt-4">Account</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">Sign in with Google</h1>
        <p className="mt-4 text-sm leading-7 text-ink/70">
          Google is optional. You can browse, add to cart, and complete checkout as a guest. Sign in
          if you want order history and easier repeat shopping.
        </p>
        <div className="relative z-10 mx-auto mt-10 border border-cocoa/10 bg-cream p-6 text-left sm:p-8">
          {error === "auth_callback" ? (
            <p className="mb-4 text-sm text-red-800" role="alert">
              Sign-in could not be completed.
              {msg ? <span className="mt-2 block text-xs text-red-900/90">{msg}</span> : null}
              {process.env.NODE_ENV === "development" && !msg ? (
                <span className="mt-2 block text-xs text-red-900/90">
                  Add this URL in Supabase → Authentication → Redirect URLs:{" "}
                  <code className="text-[11px]">http://localhost:3000/auth/callback</code> and{" "}
                  <code className="text-[11px]">https://www.moodlys.com/auth/callback</code>.
                </span>
              ) : null}
            </p>
          ) : null}
          <LoginButtons redirectTo={redirectTo} />
          <p className="mt-6 text-xs leading-6 text-ink/55">
            First Google sign-in creates your MOODLYS account. We never ask you for a password.
          </p>
        </div>
        <p className="mt-8 text-sm text-ink/55">
          <Link href="/shop" className="text-cocoa underline decoration-gold underline-offset-4">
            Continue shopping as a guest
          </Link>
          {" · "}
          <Link href="/checkout" className="text-cocoa underline decoration-gold underline-offset-4">
            Go to checkout
          </Link>
        </p>
      </div>
    </div>
  );
}
