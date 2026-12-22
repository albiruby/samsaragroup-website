import Link from "next/link";

const AMBIENCE_SRC = "/ASSETS-SAMSARA/ambience/DSC08930.webp";
const AMBIENCE_ALT = "Samsara listening room lined with vinyl records";

const ctaBase =
  "inline-flex min-h-[52px] items-center justify-center gap-3 px-8 font-label text-label-caps-sm uppercase tracking-[0.18em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta";

function ArrowRight() {
  return (
    <svg
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M1 6h10M7 2l4 4-4 4" />
    </svg>
  );
}

/*
 * Both images stay `loading="lazy"`: Next.js ships this boundary with every
 * route, and an eager <img> here is preloaded on pages that never show it.
 */
export default function NotFound() {
  return (
    <div className="min-h-[100svh] bg-surface lg:grid lg:grid-cols-2">
      <div className="relative h-[34svh] min-h-[200px] max-h-[340px] lg:order-2 lg:h-auto lg:max-h-none">
        <img
          src={AMBIENCE_SRC}
          alt={AMBIENCE_ALT}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col px-6 py-8 sm:px-10 lg:order-1 lg:min-h-[100svh] lg:px-[5vw] lg:py-[7vh]">
        <Link
          href="/"
          aria-label="Samsara Group — home"
          className="inline-flex min-h-[44px] w-fit items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
        >
          <img
            src="/ASSETS-SAMSARA/logo/samsara-black.webp"
            alt="Samsara Group"
            loading="lazy"
            className="h-8 w-auto object-contain lg:h-10"
          />
        </Link>

        <div className="flex flex-1 flex-col justify-center py-10 lg:py-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none text-on-surface">
              404
            </span>{" "}
            <span
              aria-hidden="true"
              className="h-px w-6 bg-outline-variant sm:w-8"
            />
            <span className="font-label text-label-caps-sm uppercase tracking-[0.22em] text-on-surface-variant">
              Page not found
            </span>
          </div>

          <h1 className="mt-5 font-display text-[clamp(2.5rem,4.8vw,4.5rem)] uppercase leading-[0.98] text-on-surface">
            <span className="block">This place isn’t{" "}</span>
            <span className="block">on the map</span>
          </h1>

          <p className="mt-6 max-w-[34rem] text-body-md leading-relaxed text-on-surface-variant">
            The page you’re looking for doesn’t exist — or it has moved. Let’s take
            you somewhere that does.
          </p>

          <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href="/"
              className={`${ctaBase} bg-charcoal text-white hover:bg-primary-container`}
            >
              Return home
              <ArrowRight />
            </Link>
            <Link
              href="/contact"
              className={`${ctaBase} border border-charcoal text-on-surface hover:bg-charcoal hover:text-white`}
            >
              Contact us
              <ArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
