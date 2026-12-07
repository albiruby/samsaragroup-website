import { client } from "./client";

const revalidate = { next: { revalidate: 60 } };

export async function getEvents() {
  try {
    // Event tidak punya kolom status di schema lama, jadi dokumen yang tersimpan
    // sebelum kolom itu ada tidak memiliki field ini — diperlakukan sebagai aktif.
    return await client.fetch(
      `*[_type == "event" && !(status in ["draft", "archived"])] | order(date desc) { _id, title, category, date, time, location, capacity, entry, description, image, link }`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getEvents failed:", e.message);
    return [];
  }
}

type EventsPageDoc = {
  eyebrow?: string;
  title?: string;
  emptyMessage?: string;
  seoTitle?: string;
  seoDescription?: string;
};

/**
 * The document that owns the /events copy: the small label, the headline, the
 * message shown while there are no events, and SEO. Queried by its fixed id so a
 * stray second copy cannot make the page flip between two versions. Returns null
 * when it is missing, and the page falls back to its own wording.
 */
export async function getEventsPage(): Promise<EventsPageDoc | null> {
  try {
    return await client.fetch(
      `*[_id == "eventsPage"][0]{ eyebrow, title, emptyMessage, seoTitle, seoDescription }`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getEventsPage failed:", e.message);
    return null;
  }
}

type HomePageDoc = {
  heroImage?: unknown;
  heroImageAlt?: string;
  heroLine1?: string;
  heroLine2?: string;
  aboutEyebrow?: string;
  aboutHeadingLine1?: string;
  aboutHeadingLine2?: string;
  aboutBody?: string;
  aboutCtaLabel?: string;
  aboutCtaHref?: string;
  aboutImage?: unknown;
  aboutImageAlt?: string;
  brandsEyebrow?: string;
  brandsHeading?: string;
  brandsBody?: string;
  brandsCounterLabel?: string;
  brands?: { _id?: string; slug?: string }[] | null;
  seoTitle?: string;
  seoDescription?: string;
};

/**
 * The homepage copy and its two images. Queried by fixed id so a stray second
 * document cannot make the page flip between two versions. Every value has a
 * fallback in the page itself, so a missing document is not an error.
 */
export async function getHomePage(): Promise<HomePageDoc | null> {
  try {
    return await client.fetch(
      `*[_id == "homePage"][0]{
        heroImage, heroImageAlt, heroLine1, heroLine2,
        aboutEyebrow, aboutHeadingLine1, aboutHeadingLine2, aboutBody,
        aboutCtaLabel, aboutCtaHref, aboutImage, aboutImageAlt,
        brandsEyebrow, brandsHeading, brandsBody, brandsCounterLabel,
        "brands": brands[]->{ _id, "slug": slug.current },
        seoTitle, seoDescription
      }`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getHomePage failed:", e.message);
    return null;
  }
}

/**
 * The fields the brand list and the BRANDS dropdown need. Keeping this separate
 * from the full brand projection stops every page from downloading menu panels,
 * specs and feature copy just to draw a card.
 */
const WORLD_CARD_PROJECTION = `{
  _id,
  _updatedAt,
  name,
  slug,
  tagline,
  speciality,
  logo,
  image,
  order,
  status,
  featured,
  noIndex
}`;

/**
 * Every field the brand template renders, at the top level. The old `sections`
 * array is deliberately absent: the page is a fixed template, so the Studio form
 * mirrors it field by field. That removes duplicated section types, invisible
 * text blocks, and ordering that the layout could not honour.
 */
const WORLD_PROJECTION = `{
  _id,
  _updatedAt,
  name,
  slug,
  tagline,
  description,
  image,
  gallery,
  speciality,
  logo,
  order,
  status,
  featured,
  address,
  whatsapp,
  instagramUrl,
  heroEyebrow,
  heroTitle,
  specsHeading,
  "specifications": specifications[]{ _key, label, value },
  featuresHeading,
  "features": features[]{ _key, title, copy },
  menuHeading,
  menuStyle,
  "menuPanels": menuPanels[]{ _key, tabLabel, alt, "src": image.asset->url },
  mapHeading,
  mapLat,
  mapLng,
  mapZoom,
  "outlets": outlets[]{
    _key, label, city, address, whatsappDisplay, whatsappNumber,
    "hours": hours[]{ _key, label, value },
    mapLat, mapLng, mapZoom, active
  },
  seoTitle,
  seoDescription,
  socialImage,
  noIndex,
  localBusinessType,
  "ctas": ctas[]{ _key, _type, kind, label, url },
  "hours": hours[]{ _key, label, value }
}`;

type BrandNavRow = {
  title?: string;
  brands: unknown[];
};

type BrandNavConfig = {
  rows: BrandNavRow[];
  seeAllLabel?: string;
  emptyLabel?: string;
};

/**
 * The document that owns the BRANDS dropdown: which brands sit in which row, in
 * which order. Queried by its fixed id, so a stray second document cannot make
 * the dropdown flip between two versions. Returns null when it is missing, and
 * the caller falls back to deriving rows from the brand documents themselves.
 */
export async function getBrandNavConfig(): Promise<BrandNavConfig | null> {
  try {
    return await client.fetch(
      `*[_id == "brandNav"][0]{
        seeAllLabel,
        emptyLabel,
        "rows": rows[]{ title, "brands": brands[]->{ _id, slug } }
      }`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getBrandNavConfig failed:", e.message);
    return null;
  }
}

export async function getWorlds() {
  try {
    return await client.fetch(
      `*[_type == "world"] | order(order asc, name asc) ${WORLD_CARD_PROJECTION}`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getWorlds failed:", e.message);
    throw e;
  }
}

export async function getWorldBySlug(slug: string) {
  if (!slug) return null;
  try {
    return await client.fetch(
      `*[_type == "world" && slug.current == $slug] | order(_updatedAt desc, _id asc)[0] ${WORLD_PROJECTION}`,
      { slug },
      revalidate
    );
  } catch (e) {
    console.error("getWorldBySlug failed:", e.message);
    return null;
  }
}

type Career = {
  _id: string;
  title?: string;
  department?: string;
  brand?: string;
  location?: string;
  employmentType?: string;
  summary?: string;
  description?: string;
  requirements?: { _key?: string; text?: string }[] | null;
  applyUrl?: string;
  isUrgent?: boolean;
  postedAt?: string;
};

type CareerList = {
  jobs: Career[];
  /** True when the CMS could not be reached, so the page can stay honest about it. */
  unavailable: boolean;
};

export async function getCareers(): Promise<CareerList> {
  try {
    const docs = await client.fetch(
      `*[_type == "career" && status == "active"] | order(order asc, title asc) {
        _id, title, department, brand, location, employmentType,
        summary, description,
        "requirements": requirements[]{ _key, text },
        applyUrl, isUrgent, postedAt
      }`,
      {},
      revalidate
    );
    return { jobs: (docs as Career[]).filter((c) => c.title), unavailable: false };
  } catch (e) {
    console.error("getCareers failed:", e.message);
    return { jobs: [], unavailable: true };
  }
}

type CareerPageDoc = {
  eyebrow?: string;
  title?: string;
  intro?: string;
  showBrandStrip?: boolean;
  positionsHeading?: string;
  emptyEyebrow?: string;
  emptyHeadline?: string;
  emptyMessage?: string;
  emptyCtaLabel?: string;
  applyUrl?: string;
  applyNote?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export async function getCareerPage(): Promise<CareerPageDoc | null> {
  try {
    return await client.fetch(
      `*[_id == "careerPage"][0] {
        eyebrow, title, intro, showBrandStrip,
        positionsHeading, emptyEyebrow, emptyHeadline, emptyMessage,
        emptyCtaLabel, applyUrl, applyNote,
        seoTitle, seoDescription
      }`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getCareerPage failed:", e.message);
    return null;
  }
}

type AboutPageDoc = {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  intro?: string[];
  heroImage?: unknown;
  heroImageAlt?: string;
  visionEyebrow?: string;
  visionHeading?: string;
  visionBody?: string;
  philosophyEyebrow?: string;
  philosophyHeading?: string;
  philosophy?: { _key?: string; title?: string; body?: string }[];
  seoTitle?: string;
  seoDescription?: string;
};

export async function getAboutPage(): Promise<AboutPageDoc | null> {
  try {
    return await client.fetch(
      `*[_id == "aboutPage"][0] {
        eyebrow, titleLine1, titleLine2, intro, heroImage, heroImageAlt,
        visionEyebrow, visionHeading, visionBody,
        philosophyEyebrow, philosophyHeading,
        philosophy[]{ _key, title, body },
        seoTitle, seoDescription
      }`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getAboutPage failed:", e.message);
    return null;
  }
}

/**
 * Every public brand with its outlets. The contact page flattens this into one
 * card per outlet; the brand page uses the same array for FIND US. Top-level
 * address/WhatsApp/map fields are projected only so an unmigrated brand can still
 * render one location.
 */
export async function getContactWorlds() {
  try {
    return await client.fetch(
      `*[_type == "world" && status == "active" && featured != false] | order(order asc, name asc) {
        _id, name, "slug": slug.current, order,
        address, whatsapp, mapLat, mapLng, mapZoom,
        "hours": hours[]{ _key, label, value },
        "outlets": outlets[]{
          _key, label, city, address, whatsappDisplay, whatsappNumber,
          "hours": hours[]{ _key, label, value },
          mapLat, mapLng, mapZoom, active
        }
      }`,
      {},
      revalidate
    );
  } catch (e) {
    console.error("getContactWorlds failed:", e.message);
    return null;
  }
}

export async function getCarouselImages(placement) {
  try {
    return await client.fetch(
      `*[_type == "carouselImage" && placement == $placement && active != false] | order(order asc) { title, image, alt, brand }`,
      { placement },
      revalidate
    );
  } catch (e) {
    console.error("getCarouselImages failed:", e.message);
    return [];
  }
}
