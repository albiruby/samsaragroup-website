import Link from "next/link";
import { formatHours, mapsHref, waHref } from "@/lib/locations";

const actionClass =
  "inline-flex min-h-[44px] xl:min-h-[32px] items-center text-label-caps-sm uppercase tracking-widest text-on-surface transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

/**
 * One full-width directory row. Shared by the live contact page and the layout
 * lab so the "before" state is the same markup in both places.
 */
export default function LocationRow({ location }) {
  const whatsapp = waHref(location);
  const maps = mapsHref(location);
  const hours = formatHours(location.hours);

  return (
    <li className="border-b border-outline-variant" data-location-row>
      <article className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-2 xl:grid-cols-[minmax(160px,0.8fr)_minmax(260px,1.5fr)_minmax(300px,1.1fr)_150px] xl:items-baseline">
        <h3 className="font-display text-headline-sm uppercase leading-none text-on-surface md:col-start-1 md:row-start-1 xl:col-start-1 xl:text-headline-md">
          {location.brand}
        </h3>

        {location.address ? (
          <p className="text-body-md leading-relaxed text-on-surface-variant md:col-start-1 md:row-start-2 xl:col-start-2 xl:row-start-1">
            {location.address}
          </p>
        ) : null}

        <div className="md:col-start-2 md:row-start-1 xl:col-start-3 xl:row-start-1">
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="VIEW"
              className="inline-flex min-h-[44px] items-center gap-3 text-body-md font-medium text-primary underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
            >
              {location.whatsappDisplay}
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M1 7h12M8 2l5 5-5 5" />
              </svg>
            </a>
          ) : null}

          {hours ? (
            <p className="mt-1 text-body-sm leading-relaxed text-on-surface-variant">
              {hours}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 md:col-start-2 md:row-start-2 md:justify-end xl:col-start-4 xl:row-start-1 xl:flex-col xl:items-end xl:justify-start xl:gap-x-0 xl:gap-y-1">
          {maps ? (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className={`${actionClass} underline underline-offset-4`}
            >
              Open in Maps <span aria-hidden="true">↗</span>
            </a>
          ) : null}

          <Link href={location.brandHref} className={actionClass}>
            View Brand <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </li>
  );
}
