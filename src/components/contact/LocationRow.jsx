import Link from "next/link";
import { formatHours, mapsHref, waHref } from "@/lib/locations";

const focusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

const linkClass = `inline-flex min-h-[44px] items-center text-body-md text-on-surface underline decoration-outline-variant underline-offset-4 transition-colors hover:text-terracotta hover:decoration-terracotta ${focusClass}`;

function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="1.5" y="1.5" width="21" height="21" rx="6" />
      <circle cx="12" cy="12" r="4.75" />
      <circle cx="17.75" cy="6.25" r="1.35" fill="currentColor" stroke="none" />
    </svg>
  );
}

function MapsIcon() {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 22.75S3.75 15.5 3.75 9.5a8.25 8.25 0 0 1 16.5 0C20.25 15.5 12 22.75 12 22.75Z" />
      <circle cx="12" cy="9.5" r="2.9" />
    </svg>
  );
}

/** A 48px target around a bare logo; `slot` keeps its column when others are missing. */
function IconLink({ href, label, title, slot, children }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={title}
      className={`${slot} row-start-1 inline-flex h-12 w-12 items-center justify-start text-on-surface transition-colors hover:text-terracotta ${focusClass}`}
    >
      {children}
    </a>
  );
}

/** One location: who and where on the left, how to reach it on the right. */
export default function LocationRow({ location }) {
  const hours = formatHours(location.hours);

  return (
    <li className="border-b border-outline-variant" data-location-row>
      <article className="grid gap-x-16 gap-y-4 py-8 lg:py-10 md:grid-cols-[1fr_2fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_300px] lg:items-start lg:gap-x-12">
        <div className="min-w-0">
          <h3 className="break-words font-display text-headline-sm uppercase leading-tight text-on-surface">
            {location.brand}
          </h3>
          {location.label ? (
            <p className="mt-1 text-body-md text-on-surface-variant">{location.label}</p>
          ) : null}
        </div>

        <div className="min-w-0">
          {location.address ? (
            <p className="max-w-[52ch] text-body-md leading-relaxed text-on-surface">{location.address}</p>
          ) : null}
          {hours ? (
            <p className="mt-2 text-body-md leading-relaxed text-on-surface-variant">{hours}</p>
          ) : null}
        </div>

        {/* Fixed slots, so a location without one of the logos keeps the others in line. */}
        <div className="grid grid-cols-[48px_48px_48px_auto] items-center justify-start gap-x-2 md:col-start-2 lg:-mt-2.5 lg:col-start-3 lg:row-start-1 lg:justify-between">
          <IconLink
            href={waHref(location)}
            label={`WhatsApp ${location.brand}: ${location.whatsappDisplay}`}
            title={location.whatsappDisplay}
            slot="col-start-1"
          >
            <WhatsAppIcon />
          </IconLink>
          <IconLink
            href={location.instagramUrl}
            label={`${location.brand} on Instagram`}
            title="Instagram"
            slot="col-start-2"
          >
            <InstagramIcon />
          </IconLink>
          <IconLink
            href={mapsHref(location)}
            label={`Open ${location.brand} in Maps`}
            title="Open in Maps"
            slot="col-start-3"
          >
            <MapsIcon />
          </IconLink>
          <Link
            href={location.brandHref}
            aria-label={`View brand: ${location.brand}`}
            className={`${linkClass} col-start-4 row-start-1 justify-self-start`}
          >
            View brand
          </Link>
        </div>
      </article>
    </li>
  );
}
