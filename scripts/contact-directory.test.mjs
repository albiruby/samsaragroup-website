import test from "node:test";
import assert from "node:assert/strict";
import {
  CONTACT_PAGE_SIZE,
  filterLocations,
  pageGroups,
  paginateLocations,
} from "../src/lib/contact-directory.js";

function location(id, brand, city, extra = {}) {
  return {
    id,
    brand,
    city,
    label: city,
    address: `Jl. Demo ${id}, ${city}`,
    whatsappDisplay: `+62 800-0000-${id}`,
    hours: [{ label: "Mon–Sat", value: "09:00–18:00" }],
    ...extra,
  };
}

const locations = [
  location("1", "Samsara", "Bogor"),
  location("2", "Acasa", "Bogor"),
  location("3", "Svarga", "Bogor"),
  location("4", "Outpace", "Bogor"),
  location("5", "Samsara", "Sukabumi"),
  location("6", "Acasa", "Sukabumi"),
  location("7", "Svarga", "Sukabumi"),
  location("8", "Outpace", "Sukabumi"),
  location("9", "Samsara", "Cianjur"),
];

test("contact pagination is five locations per page", () => {
  assert.equal(CONTACT_PAGE_SIZE, 5);
});

test("paginateLocations slices, clamps, and reports the visible range", () => {
  assert.deepEqual(paginateLocations([], 0), {
    page: 0,
    pageCount: 0,
    start: 0,
    end: 0,
    locations: [],
  });

  const first = paginateLocations(locations, 0);
  assert.equal(first.pageCount, 2);
  assert.equal(first.start, 0);
  assert.equal(first.end, 5);
  assert.deepEqual(first.locations.map((item) => item.id), ["1", "2", "3", "4", "5"]);

  const second = paginateLocations(locations, 1);
  assert.equal(second.start, 5);
  assert.equal(second.end, 9);
  assert.deepEqual(second.locations.map((item) => item.id), ["6", "7", "8", "9"]);

  assert.equal(paginateLocations(locations, -3).page, 0);
  assert.equal(paginateLocations(locations, 99).page, 1);
  assert.equal(paginateLocations(locations.slice(0, 5), 0).pageCount, 1);
});

test("filterLocations matches the visible row fields, case-insensitively", () => {
  assert.equal(filterLocations(locations, "").length, 9);
  assert.equal(filterLocations(locations, "  bogor  ").length, 4);
  assert.equal(filterLocations(locations, "samsara").length, 3);
  assert.equal(filterLocations(locations, "demo 7").length, 1);
  assert.equal(filterLocations(locations, "0000-5").length, 1);
  assert.equal(filterLocations(locations, "09:00").length, 9);
  assert.deepEqual(filterLocations(locations, "zzzz"), []);
});

test("pageGroups keeps city counts and flags a group split across pages", () => {
  const first = pageGroups(locations, 0);
  assert.equal(first.groups.length, 2);
  assert.deepEqual(
    first.groups.map((group) => group.city),
    ["Bogor", "Sukabumi"]
  );
  assert.equal(first.groups[0].total, 4);
  assert.equal(first.groups[0].locations.length, 4);
  assert.equal(first.groups[0].hasMore, false);
  assert.equal(first.groups[1].total, 4);
  assert.equal(first.groups[1].locations.length, 1);
  assert.equal(first.groups[1].continued, false);
  assert.equal(first.groups[1].hasMore, true);

  const second = pageGroups(locations, 1);
  assert.deepEqual(
    second.groups.map((group) => group.city),
    ["Sukabumi", "Cianjur"]
  );
  assert.equal(second.groups[0].total, 4);
  assert.equal(second.groups[0].locations.length, 3);
  assert.equal(second.groups[0].continued, true);
  assert.equal(second.groups[0].hasMore, false);
  assert.equal(second.groups[1].total, 1);
  assert.equal(second.groups[1].locations.length, 1);
  assert.equal(second.groups[1].continued, false);
});

test("pageGroups filters before paginating and clamps the page", () => {
  const filtered = filterLocations(locations, "sukabumi");
  assert.equal(filtered.length, 4);

  const page = pageGroups(filtered, 3);
  assert.equal(page.page, 0);
  assert.equal(page.pageCount, 1);
  assert.equal(page.groups.length, 1);
  assert.equal(page.groups[0].city, "Sukabumi");
  assert.equal(page.groups[0].locations.length, 4);
  assert.equal(page.groups[0].total, 4);
});

test("pageGroups handles an empty result set", () => {
  const page = pageGroups([], 0);
  assert.equal(page.pageCount, 0);
  assert.deepEqual(page.groups, []);
  assert.equal(page.start, 0);
  assert.equal(page.end, 0);
});
