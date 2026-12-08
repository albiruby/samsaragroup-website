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
 * Footer navigation. The brand names live in the marquee, so the footer keeps a
 * single compact row of page links instead of a second brand directory.
 */
export const footerNav = {
  explore: [
    { label: "About", href: "/about" },
    { label: "Brands", href: "/brands" },
    { label: "Events", href: "/events" },
    { label: "Career", href: "/career" },
    { label: "Contact", href: "/contact" },
  ],
};

/**
 * Group-level social profiles. The flagship account stands in for the group
 * until a dedicated profile exists; brand accounts live on their brand pages.
 */
export const footerSocial = [
  { label: "Instagram", href: "https://www.instagram.com/samsara.bogor" },
];
