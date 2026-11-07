import type { VerifiedCopy } from "@/lib/config/product";

export function VerifiedSection({
  title,
  data,
}: {
  title: string;
  data: VerifiedCopy;
}) {
  return (
    <section className="border-t border-cocoa/10 py-8 sm:py-10">
      <h2 className="font-display text-2xl text-cocoa sm:text-[1.65rem]">{title}</h2>
      {!data.verified ? (
        <p className="mt-2 inline-block bg-beige px-2 py-1 text-[11px] uppercase tracking-[0.16em] text-cocoa">
          Awaiting verified copy
        </p>
      ) : null}
      <p className="mt-4 max-w-2xl whitespace-pre-line text-sm leading-7 text-ink/75 sm:text-base sm:leading-8">
        {data.text}
      </p>
    </section>
  );
}
