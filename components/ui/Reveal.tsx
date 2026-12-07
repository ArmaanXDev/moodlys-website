/**
 * Fade-and-rise on scroll, done entirely in CSS.
 *
 * This used to be a client component that rendered `opacity: 0` and only became
 * visible after React hydrated and an IntersectionObserver fired. On a slow
 * connection that meant large parts of the page were blank while the JS bundle
 * downloaded — it *looked* like the site was still loading long after the server
 * had sent finished HTML.
 *
 * Now the content is visible by default and the animation is layered on with
 * scroll-driven CSS (`animation-timeline: view()`) where the browser supports it.
 * Browsers without support simply show the content with no animation, and there
 * is no JavaScript and no hydration cost either way.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  /** Kept for API compatibility: above-the-fold blocks never animate. */
  initialShown = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  initialShown?: boolean;
}) {
  const classes = ["reveal", initialShown ? "reveal-static" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={classes}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
