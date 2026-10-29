import type { Metadata } from "next";
import { PolicyNotice } from "@/components/legal/PolicyNotice";

export const metadata: Metadata = {
  title: "Return and refund policy",
  description: "Draft return and refund policy for MOODLYS. Requires legal review before publication.",
};

export default function ReturnsPage() {
  return (
    <article className="container-wide max-w-3xl py-16">
      <h1 className="font-display text-5xl text-cocoa">Return and refund policy</h1>
      <div className="mt-6">
        <PolicyNotice />
      </div>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          Food products often have limited return windows. Do not publish a generous returns promise
          until it matches how you will actually operate.
        </p>
        <p>Replace this paragraph with: eligible reasons, time limits, refund method, and damaged-in-transit process.</p>
      </div>
    </article>
  );
}
