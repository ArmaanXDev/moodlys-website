/** Decorative sparkles clipped to a cocoa festive band. */
export function FestiveBandSparkles() {
  return (
    <div className="festive-band-sparkles pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 4 }).map((_, index) => (
        <span
          key={index}
          className="sparkle"
          style={{
            left: `${12 + index * 22}%`,
            top: `${15 + ((index * 29) % 55)}%`,
            animationDelay: `${index * 0.55}s`,
          }}
        />
      ))}
    </div>
  );
}
