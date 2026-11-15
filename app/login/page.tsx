import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginButtons } from "@/components/auth/LoginButtons";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to your ${siteConfig.name} account to view orders.`,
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
      <Reveal className="mx-auto max-w-md text-center">
        <p className="text-sm font-medium tracking-[0.12em] text-gold">Welcome to MOODLYS</p>
        <p className="eyebrow mt-4">Account</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">Sign in with Google</h1>
        <p className="mt-4 text-sm leading-7 text-cocoa/75">
          Checkout works without an account. Sign in only if you want order history on your account
          page. Track order still requires sign-in today.
        </p>
        <div className="card-panel relative z-10 mx-auto mt-10 p-6 text-left sm:p-8">
          {error === "auth_callback" ? (
            <p className="mb-4 text-sm text-red-800" role="alert">
              Sign-in could not be completed.
              {msg ? (
                <>
                  {" "}
                  <span className="mt-2 block text-xs text-red-900/90">{msg}</span>
                </>
              ) : (
                <> Add this URL in Supabase → Authentication → URL configuration → Redirect URLs:{" "}
                  <code className="text-[11px]">http://localhost:3000/auth/callback</code> and your
                  live site <code className="text-[11px]">https://www.moodlys.com/auth/callback</code>.
                </>
              )}
            </p>
          ) : null}
          <LoginButtons redirectTo={redirectTo} />
        </div>
        <p className="mt-8 text-sm text-ink/55">
          <Link href="/product/study-survivor" className="text-cocoa underline-offset-2 hover:underline">
            Continue shopping
          </Link>
        </p>
      </Reveal>
    </div>
  );
}
