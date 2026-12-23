import test from "node:test";
import assert from "node:assert/strict";
import { todayInJakarta } from "../src/lib/dates.js";
import { jobPostingSchema } from "../src/lib/job-posting.js";

test("today follows Jakarta, not the server's UTC clock", () => {
  assert.equal(todayInJakarta(new Date("2026-12-23T16:59:59Z")), "2026-12-23");
  assert.equal(todayInJakarta(new Date("2026-12-23T17:00:00Z")), "2026-12-24");
  assert.equal(todayInJakarta(new Date("2026-01-05T03:00:00Z")), "2026-01-05");
});

test("a job's city goes in jobLocation, never jobLocationType", () => {
  const job = jobPostingSchema(
    { title: "Barista", location: "Bogor", employmentType: "full-time" },
    "https://example.test/form"
  );
  assert.equal(job.jobLocation.address.addressLocality, "Bogor");
  assert.equal(job.jobLocation.address.addressCountry, "ID");
  assert.equal(job.employmentType, "FULL_TIME");
  assert.equal(job.url, "https://example.test/form");
  assert.ok(!("jobLocationType" in job));
});

test("job types use Google's enum and unknown values are left out", () => {
  const typeOf = (employmentType) => jobPostingSchema({ title: "x", employmentType }).employmentType;
  assert.equal(typeOf("part-time"), "PART_TIME");
  assert.equal(typeOf("contract"), "CONTRACTOR");
  assert.equal(typeOf("internship"), "INTERN");
  assert.equal(typeOf("freelance"), undefined);
});

test("a job in Singapore is not marked as Indonesia, and unsafe apply links are dropped", () => {
  const job = jobPostingSchema(
    { title: "x", location: "Singapore", applyUrl: "javascript:alert(1)" },
    "https://example.test/form"
  );
  assert.equal(job.jobLocation.address.addressCountry, "SG");
  assert.equal(job.url, "https://example.test/form");
});
