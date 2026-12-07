/**
 * One list of navigation links, shared by the header, the mobile menu and the
 * footer. Labels and hrefs are identical to what each component rendered before;
 * only the location of the definition changed.
 */
export const nav = {
  home: { label: "HOME", href: "/" },
  brands: { label: "BRANDS", href: "/brands" },
  events: { label: "EVENTS", href: "/events" },
  career: { label: "CAREER", href: "/career" },
  about: { label: "ABOUT", href: "/about" },
  contact: { label: "CONTACT", href: "/contact" },
};

/** Mobile order: HOME, BRANDS (accordion), EVENTS, CAREER, ABOUT, CONTACT. */
export const mobileNav = [nav.home, nav.brands, nav.events, nav.career, nav.about, nav.contact];

/**
 * Footer navigation other than the dynamic BRANDS list. CONNECT and EXPLORE were
 * merged: together they held four short links, and splitting them across two
 * columns left most of the footer empty.
 */
export const footerNav = {
  explore: [
    { label: "About", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Career", href: "/career" },
    { label: "Contact", href: "/contact" },
  ],
};
