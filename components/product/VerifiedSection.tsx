import type { VerifiedCopy } from "@/lib/config/product";

export function VerifiedSection({
  title,
  data,
}: {
  title: string;
  data: VerifiedCopy;
}) {
  return (
    <section className="border-t border-cocoa/10 py-6">
      <h2 className="font-display text-2xl text-cocoa">{title}</h2>
      {!data.verified ? (
        <p className="mt-2 inline-block bg-beige px-2 py-1 text-[11px] uppercase tracking-[0.16em] text-cocoa">
          Awaiting verified copy
        </p>
      ) : null}
      <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-7 text-ink/70">{data.text}</p>
    </section>
  );
}
