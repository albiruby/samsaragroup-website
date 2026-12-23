"use client";

import { useMemo, useState } from "react";
import { safeUrl } from "@/lib/site";

const TYPE_LABELS = {
  "full-time": "Full Time",
  "part-time": "Part Time",
  contract: "Contract",
  internship: "Internship",
};

/**
 * Preferred order for the filter row. Anything else an editor types in the CMS
 * still gets a chip — this only decides where the known departments sit.
 */
const DEPARTMENT_ORDER = [
  "Kitchen",
  "Barista",
  "Front of House",
  "Guest Experience",
  "Events",
  "Operations",
  "Marketing",
];

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/**
 * Renders the CMS `date` field (YYYY-MM-DD) without touching Date or Intl. This list
 * is a client component that also renders on the server, so a locale or timezone aware
 * format could disagree between the two passes and break hydration.
 */
function formatPostedAt(value) {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return null;
  const monthIndex = Number(match[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return null;
  return `${Number(match[3])} ${MONTHS[monthIndex]} ${match[1]}`;
}

export default function CareerList({
  jobs,
  applyUrl: groupApplyUrl,
  emptyMessage,
  applyNote,
  defaultPostedAt,
}) {
  const [filter, setFilter] = useState("all");

  const departments = useMemo(() => {
    const present = new Set(jobs.map((j) => j.department).filter(Boolean));
    const known = DEPARTMENT_ORDER.filter((department) => present.has(department));
    const extra = [...present]
      .filter((department) => !DEPARTMENT_ORDER.includes(department))
      .sort((a, b) => a.localeCompare(b));
    return [
      { label: "View all", value: "all" },
      ...[...known, ...extra].map((department) => ({ label: department, value: department })),
    ];
  }, [jobs]);

  const visible = filter === "all" ? jobs : jobs.filter((j) => j.department === filter);

  return (
    <>
      {departments.length > 1 ? (
        <div className="flex flex-wrap gap-2 pb-6" role="group" aria-label="Filter lowongan per departemen">
          {departments.map((f) => {
            const active = filter === f.value;
            const count =
              f.value === "all"
                ? jobs.length
                : jobs.filter((j) => j.department === f.value).length;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={active}
                className={`inline-flex min-h-[44px] items-center gap-2 border px-4 font-body text-body-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2 ${
                  active
                    ? "border-primary bg-primary text-on-primary"
                    : "border-outline-variant text-on-surface hover:border-on-surface"
                }`}
              >
                {f.label}
                <span className={active ? "text-on-primary/75" : "text-on-surface-variant"}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {visible.length === 0 && emptyMessage ? (
        <p className="border border-outline-variant p-6 text-body-md text-on-surface-variant">
          {emptyMessage}
        </p>
      ) : null}

      <div className="border-t border-outline-variant">
        {visible.map((job) => {
          const href = safeUrl(job.applyUrl) || safeUrl(groupApplyUrl);
          const postedAt = job.postedAt || defaultPostedAt;
          const postedLabel = formatPostedAt(postedAt);
          const facts = [
            TYPE_LABELS[job.employmentType] || job.employmentType,
            job.location,
            job.brand,
          ].filter(Boolean);
          return (
            <article
              key={job._id}
              className="grid gap-x-16 gap-y-5 border-b border-outline-variant py-8 lg:py-10 lg:grid-cols-[1fr_1.6fr_auto]"
            >
              <div className="min-w-0">
                {job.isUrgent ? (
                  <p className="mb-2 font-body text-body-sm font-medium text-terracotta">Urgent</p>
                ) : null}
                <h3 className="break-words font-display text-headline-sm uppercase leading-tight text-on-surface">
                  {job.title}
                </h3>
                {job.department ? (
                  <p className="mt-2 text-body-md text-on-surface">{job.department}</p>
                ) : null}
                {facts.length ? (
                  <p className="mt-1 text-body-sm text-on-surface-variant">{facts.join(", ")}</p>
                ) : null}
                {postedLabel ? (
                  <p className="mt-1 text-body-sm text-on-surface-variant">
                    Posted at <time dateTime={postedAt}>{postedLabel}</time>
                  </p>
                ) : null}
              </div>

              <div className="min-w-0 max-w-[62ch] text-body-md leading-relaxed text-on-surface-variant">
                {job.summary ? <p className="text-on-surface">{job.summary}</p> : null}
                {job.description ? <p className="mt-3">{job.description}</p> : null}
                {job.requirements?.length ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5">
                    {job.requirements.map((r, i) => (
                      <li key={r._key || i}>{r.text}</li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Apply: ${job.title}`}
                  className="inline-flex min-h-[48px] items-center justify-self-start bg-primary px-7 font-body text-body-md text-on-primary transition-colors hover:bg-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2 lg:self-start"
                >
                  Apply
                </a>
              ) : null}
            </article>
          );
        })}
      </div>

      {applyNote ? (
        <p className="pt-6 text-body-sm text-on-surface-variant">{applyNote}</p>
      ) : null}
    </>
  );
}