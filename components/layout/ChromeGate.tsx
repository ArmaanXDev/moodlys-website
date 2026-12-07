"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Hides site chrome on distraction-free routes (checkout).
 *
 * Only this tiny component needs `usePathname`; the header and footer markup are
 * passed in as children from a Server Component, so they stay server-rendered
 * instead of being shipped to the browser as client JavaScript.
 */
export function ChromeGate({
  children,
  hiddenOn,
}: {
  children: ReactNode;
  hiddenOn: readonly string[];
}) {
  const pathname = usePathname();
  if (hiddenOn.includes(pathname ?? "")) return null;
  return <>{children}</>;
}
