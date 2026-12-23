import { SITE_URL, safeUrl } from "./site.js";

const ORGANIZATION = "Samsara Group";

/** Studio values → the enum schema.org and Google expect. */
const EMPLOYMENT_TYPES = {
  "full-time": "FULL_TIME",
  "part-time": "PART_TIME",
  contract: "CONTRACTOR",
  internship: "INTERN",
};

/**
 * JobPosting structured data for one vacancy.
 *
 * The Studio field `location` is a city, so it belongs in `jobLocation`.
 * `jobLocationType` only accepts TELECOMMUTE and is for fully remote roles.
 */
export function jobPostingSchema(job, fallbackUrl) {
  const employmentType = EMPLOYMENT_TYPES[job.employmentType];
  const city = job.location?.trim();

  return {
    "@type": "JobPosting",
    title: job.title,
    description: job.description || job.summary || "",
    ...(employmentType ? { employmentType } : {}),
    ...(job.postedAt ? { datePosted: job.postedAt } : {}),
    hiringOrganization: {
      "@type": "Organization",
      name: job.brand || ORGANIZATION,
      sameAs: SITE_URL,
    },
    ...(city
      ? {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: city,
              addressCountry: /singapore|singapura/i.test(city) ? "SG" : "ID",
            },
          },
        }
      : {}),
    url: safeUrl(job.applyUrl) || fallbackUrl,
  };
}
