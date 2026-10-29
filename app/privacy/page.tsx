import type { Metadata } from "next";
import { PolicyNotice } from "@/components/legal/PolicyNotice";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "Draft privacy policy for MOODLYS. Requires legal review before publication.",
};

export default function PrivacyPage() {
  return (
    <article className="container-wide max-w-3xl py-16">
      <h1 className="font-display text-5xl text-cocoa">Privacy policy</h1>
      <div className="mt-6">
        <PolicyNotice />
      </div>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          MOODLYS may collect name, mobile number, email, and delivery address when you prepare an
          order enquiry. Cart contents are stored in your browser until you clear them.
        </p>
        <p>
          Contact for privacy questions: {siteConfig.contactEmail}. Replace this draft with a policy
          that covers cookies, analytics, payment processors, and data retention once those tools
          are chosen.
        </p>
      </div>
    </article>
  );
}
