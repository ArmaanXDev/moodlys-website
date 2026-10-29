import type { Metadata } from "next";
import { PolicyNotice } from "@/components/legal/PolicyNotice";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "Draft terms and conditions for MOODLYS. Requires legal review before publication.",
};

export default function TermsPage() {
  return (
    <article className="container-wide max-w-3xl py-16">
      <h1 className="font-display text-5xl text-cocoa">Terms and conditions</h1>
      <div className="mt-6">
        <PolicyNotice />
      </div>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          Use of this website does not create a completed sale until payment is collected through a
          connected gateway or a confirmed order process you operate off-site.
        </p>
        <p>
          Add governing law, product descriptions, pricing errors, and limitation of liability after
          legal review. Do not treat this draft as enforceable.
        </p>
      </div>
    </article>
  );
}
