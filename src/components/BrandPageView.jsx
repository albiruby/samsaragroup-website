import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import TextClipReveal from "@/components/TextClipReveal";
import HeroCarousel from "@/components/HeroCarousel";
import ImageParallax from "@/components/ImageParallax";
import LeafletMap from "@/components/LeafletMap";
import MenuGallery from "@/components/MenuGallery";
import BrandActions from "@/components/BrandActions";
import BrandHours from "@/components/BrandHours";
import { ogImageUrl, sizedUrl } from "@/sanity/lib/image";
import { jsonLdHtml } from "@/lib/jsonld";
import { mapsHref, outletsForWorld, waHref } from "@/lib/outlets";
import { siteUrl } from "@/lib/site";

/**
 * Gallery uses one shape: a galleryItem with an image, optional alt, and a
 * decorative flag. Legacy bare images are still accepted so a partially
 * migrated document cannot break the page.
 */
function galleryItems(gallery) {
  return (gallery || [])
    .map((item) => {
      if (item && item._type === "galleryItem") {
        if (!item.image?.asset) return null;
        return {
          src: sizedUrl(item.image, 1600),
          alt: item.decorative ? "" : item.alt || "",
        };
      }

      return item?.asset ? { src: sizedUrl(item, 1600), alt: "" } : null;
    })
    .filter(Boolean);
}

/** Panels keep their own dimensions so the menu layouts can size them correctly. */
function menuPanels(panels, brandName) {
  return (panels || [])
    .filter((panel) => panel?.src)
    .map((panel) => ({
      key: panel._key,
      src: panel.src,
      alt:
        panel.alt ||
        (panel.tabLabel
          ? `${brandName} menu — ${panel.tabLabel}`
          : `${brandName} menu`),
      tabLabel: panel.tabLabel,
    }));
}

/** Shown only when a brand has no menu yet, instead of leaving a hole. */
function MenuPlaceholder({ heading }) {
  return (
    <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-28">
      <ScrollReveal>
        <h2 className="mb-6 text-headline-sm font-display uppercase tracking-wide text-on-surface">
          {heading}
        </h2>
        <div className="flex min-h-[180px] items-center justify-center border border-dashed border-outline-variant bg-surface-container-low">
          <p className="text-body-sm uppercase tracking-[0.15em] text-on-surface-variant">
            Menu coming soon
          </p>
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * Structured data type. The CMS field is authoritative; the slug map is only a
 * fallback for a document saved before that field existed. An explicit "none"
 * is respected so an editor can switch LocalBusiness off.
 */
const LOCAL_BUSINESS_TYPES = {
  samsara: "Restaurant",
  svarga: "Restaurant",
  acasa: "Resort",
};

function localBusinessSchema({ world, config, name, outlets }) {
  const slug = config?.slug || world?.slug?.current;
  const configured = world?.localBusinessType;
  const type =
    configured === undefined || configured === null || configured === ""
      ? LOCAL_BUSINESS_TYPES[slug]
      : configured === "none"
        ? null
        : configured;
  const places = (outlets || []).filter(
    (outlet) => outlet.address || outlet.whatsappDisplay
  );
  if (!type || !places.length) return null;

  const url = siteUrl(`/${slug}`);
  const image =
    ogImageUrl(world?.socialImage || world?.image) ||
    (config?.image ? siteUrl(config.image) : undefined);

  return {
    "@context": "https://schema.org",
    "@graph": places.map((outlet, index) => ({
      "@type": type,
      "@id": `${url}#business${places.length > 1 ? `-${index + 1}` : ""}`,
      name:
        places.length > 1
          ? `${name} — ${outlet.label || outlet.city}`
          : name,
      url,
      ...(image ? { image } : {}),
      ...(outlet.whatsappDisplay
        ? { telephone: outlet.whatsappDisplay }
        : {}),
      ...(outlet.address
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress: outlet.address,
              addressCountry: "ID",
            },
          }
        : {}),
      ...(outlet.coords
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: outlet.coords.lat,
              longitude: outlet.coords.lng,
            },
          }
        : {}),
      ...(world?.instagramUrl ? { sameAs: [world.instagramUrl] } : {}),
      parentOrganization: {
        "@type": "Organization",
        name: "Samsara Group",
        url: siteUrl("/"),
      },
    })),
  };
}

/**
 * The layout shared by every brand page: hero, carousel, an optional feature row,
 * a two-column block (copy + specs next to the portrait photo), menu, then
 * location. Every string, image and coordinate comes from the CMS. `config` only
 * supplies the fallback for a field the Studio has not filled yet, and is
 * optional so a brand created purely from the CMS can use the same layout.
 */
export default function BrandPageView({ world, config = {} }) {
  const name = world?.name || config.name || "Brand";
  const h1Text = world?.heroTitle || name;
  const tagline = world?.tagline || config.tagline || "";
  const intro = world?.description || config.intro || "";
  const logoUrl = world?.logo ? sizedUrl(world.logo, 600) : config.logo || null;

  const gallery = galleryItems(world?.gallery);
  const heroImages = gallery.length ? gallery : config.gallery || [];

  const specs = world?.specifications?.length
    ? world.specifications.map((row) => [row.label, row.value])
    : config.specs || [];
  const specsHeading = world?.specsHeading || config.specsHeading || "SPECIFICATIONS";
  const features = (world?.features || []).filter((card) => card?.title);
  const featuresHeading = world?.featuresHeading || "";

  const outlets = outletsForWorld(world, config);
  const primary = outlets[0] || null;
  const hasCoords =
    typeof world?.mapLat === "number" && typeof world?.mapLng === "number";
  const coords =
    primary?.coords ||
    (hasCoords ? { lat: world.mapLat, lng: world.mapLng } : config.coords || null);

  const address = primary?.address || world?.address || config.address || null;
  const whatsapp = primary?.whatsappDisplay || world?.whatsapp || config.whatsapp || null;
  const primaryHours = primary?.hours || [];
  const portraitUrl = world?.image ? sizedUrl(world.image, 1100) : config.image || null;
  const panels = menuPanels(world?.menuPanels, name);
  const businessSchema = localBusinessSchema({
    world,
    config,
    name,
    outlets,
  });

  const hasLocation = Boolean(
    outlets.length ||
      coords ||
      address ||
      whatsapp ||
      primaryHours.length ||
      (world?.hours || []).length
  );

  return (
    <>
      {businessSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdHtml(businessSchema) }}
        />
      ) : null}
      <Header />

      <section className="bg-surface pt-28 pb-16 max-w-[1520px] mx-auto px-6 lg:px-10">
        <ScrollReveal>
          <span className="mb-4 block text-label-caps-sm uppercase tracking-[0.2em] text-on-surface-variant">
            {world?.heroEyebrow || "BRANDS"}
          </span>
          {logoUrl ? (
            <h1 className="h-12 md:h-16 w-fit">
              <span className="sr-only">{h1Text}</span>
              <img src={logoUrl} alt="" aria-hidden="true" className="h-full w-auto" />
            </h1>
          ) : (
            <TextClipReveal>
              <h1 className="text-display-md-mobile md:text-display-md font-display uppercase leading-[0.95] text-on-surface">
                {world?.heroTitle || name.toUpperCase()}
              </h1>
            </TextClipReveal>
          )}
          {tagline ? (
            <p className="mt-6 max-w-lg text-body-md text-on-surface-variant leading-relaxed">
              {tagline}
            </p>
          ) : null}
        </ScrollReveal>
      </section>

      {heroImages.length ? (
        <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-16">
          <ScrollReveal>
            <ImageParallax className="w-full">
              <HeroCarousel images={heroImages} />
            </ImageParallax>
          </ScrollReveal>
        </section>
      ) : null}

      {features.length ? (
        <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-16">
          <ScrollReveal>
            {featuresHeading ? (
              <h2 className="mb-4 block text-label-caps-sm uppercase tracking-[0.2em] text-on-surface-variant">
                {featuresHeading}
              </h2>
            ) : null}
            <div className="grid gap-8 border-t border-outline-variant pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((card) => (
                <div key={card._key || card.title}>
                  <h3 className="mb-3 font-display text-headline-sm uppercase text-on-surface">
                    {card.title}
                  </h3>
                  {card.copy ? (
                    <p className="text-body-sm text-on-surface-variant leading-relaxed">
                      {card.copy}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>
      ) : null}

      <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-28">
        <div className={`grid gap-8 lg:gap-16 ${portraitUrl ? "lg:grid-cols-12" : ""}`}>
          <div className={portraitUrl ? "lg:col-span-7" : ""}>
            <ScrollReveal>
              <div className="space-y-12">
                {intro ? (
                  <p className="text-body-md text-on-surface-variant leading-relaxed">{intro}</p>
                ) : null}

                {specs.length ? (
                  <div className="border-t border-outline-variant pt-8">
                    <h2 className="mb-6 text-headline-sm font-display uppercase tracking-wide text-on-surface">
                      {specsHeading}
                    </h2>
                    <div className="space-y-4">
                      {specs.map(([label, value]) => (
                        <div
                          key={label}
                          className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-outline-variant pb-4"
                        >
                          <span className="text-label-caps-sm uppercase tracking-wider text-on-surface-variant shrink-0">
                            {label}
                          </span>
                          <span className="text-body-md text-on-surface min-w-0">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <BrandActions world={world} fallbacks={config.actions || []} />
              </div>
            </ScrollReveal>
          </div>

          {portraitUrl ? (
            <div className="lg:col-span-5">
              <ScrollReveal>
                <div className="img-hover w-full aspect-[4/5]">
                  <img
                    src={portraitUrl}
                    alt={name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </ScrollReveal>
            </div>
          ) : null}
        </div>
      </section>

      {panels.length ? (
        <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-28">
          <ScrollReveal>
            <TextClipReveal>
              <h2 className="mb-6 text-headline-sm font-display uppercase tracking-wide text-on-surface">
                {world?.menuHeading || "MENU"}
              </h2>
            </TextClipReveal>
            <MenuGallery panels={panels} heading="" variant={world?.menuStyle || "auto"} />
          </ScrollReveal>
        </section>
      ) : config.menuPlaceholder ? (
        <MenuPlaceholder heading={world?.menuHeading || "MENU"} />
      ) : null}

      {hasLocation ? (
        <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-28">
          <ScrollReveal>
            <TextClipReveal>
              <h2 className="mb-6 text-headline-sm font-display uppercase tracking-wide text-on-surface">
                {world?.mapHeading || "FIND US"}
              </h2>
            </TextClipReveal>
            {coords ? (
              <div className="w-full h-[300px] md:h-[400px] border border-outline-variant overflow-hidden">
                <LeafletMap
                  lat={coords.lat}
                  lng={coords.lng}
                  zoom={primary?.mapZoom || world?.mapZoom || 16}
                  className="w-full h-full"
                  label={`Lokasi ${name}${outlets.length > 1 && primary?.label ? ` — ${primary.label}` : ""}${address ? `, ${address}` : ""}`}
                />
              </div>
            ) : null}
            <div className="mt-6">
              <p className="text-body-md text-on-surface font-medium">{name}</p>
              {tagline ? <p className="text-body-sm text-on-surface-variant">{tagline}</p> : null}

              {outlets.length ? (
                <div className={outlets.length > 1 ? "mt-5 grid gap-6 sm:grid-cols-2" : "mt-2"}>
                  {outlets.map((outlet) => {
                    const whatsappHref = waHref(outlet);
                    const mapsUrl = mapsHref(outlet);
                    return (
                      <div
                        key={outlet.id}
                        className={outlets.length > 1 ? "border-t border-outline-variant pt-4" : ""}
                      >
                        {outlets.length > 1 ? (
                          <p className="mb-1 font-label text-body-sm uppercase tracking-[0.15em] text-on-surface-variant">
                            {outlet.label || outlet.city}
                          </p>
                        ) : null}
                        {outlet.address ? (
                          <p className="text-body-sm text-on-surface-variant">{outlet.address}</p>
                        ) : null}
                        {whatsappHref && outlet.whatsappDisplay ? (
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-body-sm text-primary underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
                          >
                            WhatsApp: {outlet.whatsappDisplay}
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 12 12"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              aria-hidden="true"
                            >
                              <path d="M1 6h10M7 2l4 4-4 4" />
                            </svg>
                          </a>
                        ) : outlet.whatsappDisplay ? (
                          <p className="text-body-sm text-on-surface-variant">
                            WhatsApp: {outlet.whatsappDisplay}
                          </p>
                        ) : null}
                        <BrandHours hours={outlet.hours} className="mt-3" />
                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex min-h-[44px] items-center text-label-caps-sm uppercase tracking-widest text-on-surface underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
                          >
                            Open in Maps ↗
                          </a>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : address || whatsapp || primaryHours.length ? (
                <div className="mt-2">
                  {address ? (
                    <p className="text-body-sm text-on-surface-variant">{address}</p>
                  ) : null}
                  {whatsapp ? (
                    <p className="text-body-sm text-on-surface-variant">WhatsApp: {whatsapp}</p>
                  ) : null}
                  <BrandHours
                    hours={primaryHours.length ? primaryHours : world?.hours}
                    className="mt-3"
                  />
                </div>
              ) : null}
            </div>
          </ScrollReveal>
        </section>
      ) : null}

      <Footer />
    </>
  );
}
