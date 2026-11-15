import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How MOODLYS collects and uses personal information.",
};

export default function PrivacyPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16">
      <Reveal>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">Privacy policy</h1>
      <p className="mt-4 text-sm text-ink/55">Last updated: November 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          {siteConfig.legalName} (“MOODLYS”) respects your privacy. This policy explains what we
          collect when you use {siteConfig.url} and how we use it.
        </p>
        <h2 className="font-display text-xl text-cocoa">Information we collect</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Orders:</strong> name, mobile number, email, delivery address, PIN code, and
            order details.
          </li>
          <li>
            <strong>Account sign-in:</strong> if you sign in (for example with Google), we receive
            basic profile information from the auth provider to identify your account.
          </li>
          <li>
            <strong>Enquiries:</strong> information you submit on contact or wholesale forms.
          </li>
          <li>
            <strong>Cart:</strong> items you add are stored in your browser until you clear them or
            complete checkout.
          </li>
        </ul>
        <h2 className="font-display text-xl text-cocoa">How we use information</h2>
        <p>
          We use your data to process orders, communicate about delivery, respond to enquiries,
          prevent fraud, and improve the Site. We do not sell your personal information.
        </p>
        <h2 className="font-display text-xl text-cocoa">Payment and service providers</h2>
        <p>
          Payments are processed by Razorpay (or other providers we enable). They handle card and UPI
          data under their own privacy policies. We may use email (Resend), hosting (Vercel), and
          database (Supabase) services that process data on our behalf.
        </p>
        <h2 className="font-display text-xl text-cocoa">Retention</h2>
        <p>
          We keep order records as needed for accounts, tax, and customer support. You may ask us to
          correct inaccurate contact details.
        </p>
        <h2 className="font-display text-xl text-cocoa">Your choices</h2>
        <p>
          You can contact us to ask about data we hold about your orders or enquiries. You may clear
          cart data in your browser at any time.
        </p>
        <h2 className="font-display text-xl text-cocoa">Contact</h2>
        <p>
          Privacy questions:{" "}
          <a className="underline decoration-gold underline-offset-4" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>
          .
        </p>
      </div>
      </Reveal>
    </article>
  );
}
