import ScrollReveal from "@/components/ScrollReveal";
import { safeUrl } from "@/lib/site";
import { sizedUrl } from "@/sanity/lib/image";
import { eventDateParts } from "@/lib/dates";

/** One row per event, led by its date. Empty CMS fields leave no gap. */
export default function EventList({ events }) {
  return (
    <ul className="border-t border-outline-variant">
      {events.map((event) => {
        const href = safeUrl(event.link);
        const date = eventDateParts(event.date);
        const facts = [
          ["Time", event.time],
          ["Location", event.location],
          ["Entry", event.entry],
          ["Capacity", event.capacity],
        ].filter(([, value]) => value);

        return (
          <ScrollReveal as="li" key={event._id} className="border-b border-outline-variant">
            <article className="grid gap-x-10 gap-y-5 py-8 md:grid-cols-[120px_1fr] lg:grid-cols-[160px_1fr_minmax(320px,36%)] lg:py-10">
              {date ? (
                <time dateTime={event.date} className="flex items-baseline gap-3 md:block">
                  <span className="font-display text-[48px] leading-none lg:text-[56px] text-on-surface">
                    {date.day}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant md:mt-2 md:block">
                    {date.month} {date.year}
                  </span>
                </time>
              ) : (
                <p className="font-body text-body-md text-on-surface-variant">{event.date}</p>
              )}

              <div className="min-w-0 md:col-start-2">
                {event.category ? (
                  <p className="mb-2 font-body text-body-sm text-terracotta">{event.category}</p>
                ) : null}
                <h2 className="break-words font-display text-headline-sm uppercase leading-tight text-on-surface">
                  {event.title}
                </h2>
                {event.description ? (
                  <p className="mt-3 max-w-xl font-body text-body-md leading-relaxed text-on-surface-variant">
                    {event.description}
                  </p>
                ) : null}
                {facts.length ? (
                  <dl className="mt-4 grid grid-cols-[88px_1fr] gap-y-1 font-body text-body-md">
                    {facts.map(([label, value]) => (
                      <div key={label} className="contents">
                        <dt className="text-on-surface-variant">{label}</dt>
                        <dd className="text-on-surface">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit: ${event.title}`}
                    className="mt-5 inline-flex min-h-[48px] items-center bg-primary px-7 font-body text-body-md text-on-primary transition-colors hover:bg-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
                  >
                    Visit
                  </a>
                ) : null}
              </div>

              {event.image ? (
                <div className="aspect-[4/3] overflow-hidden bg-surface-container md:col-start-2 lg:col-start-3 lg:row-start-1">
                  <img
                    src={sizedUrl(event.image, 1100)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
            </article>
          </ScrollReveal>
        );
      })}
    </ul>
  );
}
