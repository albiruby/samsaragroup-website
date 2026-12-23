import test from "node:test";
import assert from "node:assert/strict";
import { BRAND_PAGES } from "../src/lib/brand-pages.js";
import {
  contactFallbackLocations,
  formatHours,
  groupLocationsByCity,
  locationForWorld,
  locationsFromWorlds,
  mapsHref,
  normalizePhone,
  waHref,
} from "../src/lib/locations.js";

test("normalizePhone converts display numbers to wa.me digits", () => {
  assert.equal(normalizePhone("+62 852-8127-1988"), "6285281271988");
  assert.equal(normalizePhone("0813-2148-132"), "628132148132");
  assert.equal(normalizePhone("6281188887828"), "6281188887828");
  assert.equal(normalizePhone(""), null);
  assert.equal(normalizePhone(null), null);
});

test("waHref and mapsHref build safe outbound links", () => {
  const location = {
    whatsappDisplay: "+62 852-8127-1988",
    address: "Jl. Jalak Harupat No.19, Bogor",
    coords: { lat: -6.5938597, lng: 106.8035144 },
  };
  assert.equal(waHref(location), "https://wa.me/6285281271988");
  assert.equal(
    mapsHref(location),
    "https://www.google.com/maps/search/?api=1&query=-6.5938597,106.8035144"
  );
  assert.equal(
    mapsHref({ address: "Jl. Jalak Harupat No.19, Bogor" }),
    "https://www.google.com/maps/search/?api=1&query=Jl.%20Jalak%20Harupat%20No.19%2C%20Bogor"
  );
  assert.equal(waHref({}), null);
  assert.equal(mapsHref({}), null);
});

test("one world maps to one location from the top-level fields", () => {
  const world = {
    _id: "world-samsara",
    name: "Samsara",
    slug: "samsara",
    city: "Bogor",
    locationLabel: "Bogor",
    address: "Jl. Jalak Harupat No.19",
    whatsapp: "+62 852-8127-1988",
    mapLat: -6.5938597,
    mapLng: 106.8035144,
    mapZoom: 17,
    hours: [{ label: "Mon-Sat", value: "09:00-18:00" }],
  };

  const location = locationForWorld(world);
  assert.equal(location.brand, "Samsara");
  assert.equal(location.brandHref, "/samsara");
  assert.equal(location.city, "Bogor");
  assert.equal(location.label, "Bogor");
  assert.equal(location.address, "Jl. Jalak Harupat No.19");
  assert.equal(location.whatsappNumber, "6285281271988");
  assert.equal(location.coords.lat, -6.5938597);
  assert.equal(location.mapZoom, 17);
  assert.equal(location.hours.length, 1);
});

test("a location carries a safe Instagram link, or none", () => {
  const world = { name: "Kala", slug: "kala", address: "Jl. Uji 1" };
  const url = "https://www.instagram.com/kala";
  assert.equal(locationForWorld({ ...world, instagramUrl: url }).instagramUrl, url);
  assert.equal(locationForWorld({ ...world, instagramUrl: "javascript:alert(1)" }).instagramUrl, null);
  assert.equal(locationForWorld(world).instagramUrl, null);
});

test("two same-name worlds stay separate locations", () => {
  const bogor = locationForWorld({
    _id: "world-samsara",
    name: "Samsara Bogor",
    slug: "samsara",
    city: "Bogor",
    address: "Jl. Jalak Harupat No.19",
    whatsapp: "+62 852-8127-1988",
  });
  const jakarta = locationForWorld({
    _id: "world-samsara-jakarta",
    name: "Samsara Jakarta",
    slug: "samsara-jakarta",
    city: "Jakarta",
    address: "Jl. Contoh No.1",
    whatsapp: "0812-000-0000",
  });

  assert.notEqual(bogor.id, jakarta.id);
  assert.equal(bogor.brandHref, "/samsara");
  assert.equal(jakarta.brandHref, "/samsara-jakarta");
  assert.equal(bogor.city, "Bogor");
  assert.equal(jakarta.city, "Jakarta");
});

test("a world without address or WhatsApp produces no contact card", () => {
  assert.equal(
    locationForWorld({
      _id: "world-grove",
      name: "Grove",
      slug: "grove",
      city: "Bogor",
    }),
    null
  );
});

test("a missing CMS document falls back to the brand config", () => {
  const location = locationForWorld(null, BRAND_PAGES.svarga);
  assert.equal(location.brand, "Svarga");
  assert.equal(location.brandHref, "/svarga");
  assert.equal(location.city, "Sukabumi");
  assert.equal(location.whatsappNumber, "628132148132");
  assert.deepEqual(location.hours, []);
});

test("locationsFromWorlds keeps order and drops empty locations", () => {
  const locations = locationsFromWorlds([
    {
      _id: "world-samsara",
      name: "Samsara",
      slug: "samsara",
      city: "Bogor",
      address: "Jl. Jalak Harupat No.19",
      whatsapp: "0811",
    },
    {
      _id: "world-outpace",
      name: "Outpace",
      slug: "outpace",
      city: "Bogor",
    },
    {
      _id: "world-svarga",
      name: "Svarga",
      slug: "svarga",
      city: "Sukabumi",
      address: "Jl. Raya Nagrak",
      whatsapp: "0813",
    },
  ]);

  assert.deepEqual(
    locations.map((location) => location.brand),
    ["Samsara", "Svarga"]
  );
});

test("contact fallback keeps the three established locations for an outage", () => {
  const locations = contactFallbackLocations();
  assert.equal(locations.length, 3);
  assert.deepEqual(
    locations.map((location) => location.brand),
    ["Samsara", "Svarga", "Acasa"]
  );
  assert.deepEqual(
    locations.map((location) => location.city),
    ["Bogor", "Sukabumi", "Bogor"]
  );
  assert.ok(locations.every((location) => location.hours.length === 0));
});

test("hours are off by default and only render when an editor adds them", () => {
  const location = locationForWorld({
    _id: "world-loka",
    name: "Loka",
    slug: "loka",
    city: "Jakarta",
    address: "Jl. Contoh No.1",
  });

  assert.deepEqual(location.hours, []);
  assert.equal(formatHours(location.hours), "");
});

test("groupLocationsByCity keeps first-seen order and joins the same city", () => {
  const groups = groupLocationsByCity([
    { id: "samsara", brand: "Samsara", city: "Bogor" },
    { id: "svarga", brand: "Svarga", city: "Sukabumi" },
    { id: "acasa", brand: "Acasa", city: "Bogor" },
    { id: "loka", brand: "Loka", city: "", label: "Ciawi" },
  ]);

  assert.deepEqual(
    groups.map((group) => group.city),
    ["Bogor", "Sukabumi", "Ciawi"]
  );
  assert.equal(groups[0].locations.length, 2);
  assert.deepEqual(
    groups[0].locations.map((location) => location.brand),
    ["Samsara", "Acasa"]
  );
});

test("formatHours joins complete rows and skips empty ones", () => {
  assert.equal(
    formatHours([
      { label: "Mon–Sat", value: "09:00–18:00" },
      { label: "Sun", value: "By appointment" },
    ]),
    "Mon–Sat: 09:00–18:00 · Sun: By appointment"
  );
  assert.equal(formatHours([{ label: "", value: "09:00" }, null]), "");
  assert.equal(formatHours([]), "");
});
