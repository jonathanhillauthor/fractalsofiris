// The main navigation, used by the top bar and the mobile drawer.
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/library", label: "Story Library" },
  { href: "/my-library", label: "My Library" },
  { href: "/map", label: "Fractals Map" },
  { href: "/subscribe", label: "Subscribe" },
  { href: "/about", label: "About us" },
] as const;

/** What the /subscribe link and button say to someone who already has a free account. */
export const BECOME_A_FRACTAL = "Become a Fractal";

/** `highlight`: drawn as a filled, eye-catching button (Become a Fractal). */
export type NavLinkItem = { href: string; label: string; highlight?: boolean };

/** The links, with "Subscribe" reading "Become a Fractal" for signed-in readers. */
export function navLinks(signedIn: boolean): NavLinkItem[] {
  return NAV_LINKS.map((l) => (signedIn && l.href === "/subscribe" ? { ...l, label: BECOME_A_FRACTAL, highlight: true } : { ...l }));
}
