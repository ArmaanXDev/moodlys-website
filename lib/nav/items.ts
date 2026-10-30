export type SiteNavItem = {
  href: string;
  label: string;
  signInRequired?: boolean;
};

/** Guests go to login with return path; signed-in users open the protected page. */
export function resolveNavHref(item: SiteNavItem, signedIn: boolean) {
  if (item.signInRequired && !signedIn) {
    return `/login?next=${encodeURIComponent(item.href)}`;
  }
  return item.href;
}

export function isNavItemActive(item: SiteNavItem, pathname: string) {
  if (item.href === "/") return pathname === "/";
  if (item.href.startsWith("/#")) return pathname === "/";
  return pathname === item.href;
}
