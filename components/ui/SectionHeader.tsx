export function SectionHeader({
  eyebrow,
  title,
  description,
  tone = "light",
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const titleClass = tone === "dark" ? "text-cream" : "text-cocoa";
  const bodyClass = tone === "dark" ? "text-cream/72" : "text-ink/70";

  return (
    <header className={className}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className={`mt-3 section-title ${titleClass}`}>{title}</h2>
      {description ? (
        <p className={`mt-4 max-w-2xl text-sm leading-7 sm:text-base sm:leading-8 ${bodyClass}`}>
          {description}
        </p>
      ) : null}
      <div className={`accent-rule ${tone === "dark" ? "bg-gold/80" : ""}`} aria-hidden />
    </header>
  );
}
