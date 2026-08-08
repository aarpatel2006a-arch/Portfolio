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
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "work", label: "Projects", href: "#work" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "credentials", label: "Credentials", href: "#credentials" },
  { id: "resume", label: "Resume", href: "#resume" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export const footerNav: NavItem[] = [
  { id: "about", label: "About", href: "#about" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "credentials", label: "Credentials", href: "#credentials" },
  { id: "resume", label: "Resume", href: "/resume" },
  { id: "contact", label: "Contact", href: "#contact" },
];
