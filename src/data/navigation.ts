/**
 * ─── Navigation ──────────────────────────────────────────────────────────────
 * Primary navigation (anchored to in-page sections) and footer mirror.
 */

export type NavItem = {
  id: string;
  label: string;
  href: string;
};

export const primaryNav: NavItem[] = [
  { id: "home", label: "Home", href: "#home" },
  { id: "about", label: "About", href: "#about" },
  { id: "services", label: "Services", href: "#services" },
  { id: "work", label: "Work", href: "#work" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export const footerNav: NavItem[] = [
  { id: "about", label: "About", href: "#about" },
  { id: "services", label: "Services", href: "#services" },
  { id: "work", label: "Work", href: "#work" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "contact", label: "Contact", href: "#contact" },
  { id: "resume", label: "Resume", href: "/resume" },
];
