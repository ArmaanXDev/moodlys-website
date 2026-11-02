/** Slow floating dot lights clipped to a cocoa festive band. */
export function FestiveBandSparkles() {
  return (
    <div className="festive-band-sparkles pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 10 }).map((_, index) => (
        <span
          key={index}
          className="festive-dot-light"
          style={{
            left: `${8 + ((index * 19) % 84)}%`,
            top: `${12 + ((index * 23) % 72)}%`,
            animationDelay: `${index * 0.9}s`,
            animationDuration: `${9 + (index % 4) * 2}s`,
          }}
        />
      ))}
    </div>
  );
}
