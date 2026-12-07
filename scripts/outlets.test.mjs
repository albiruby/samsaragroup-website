import test from "node:test";
import assert from "node:assert/strict";
import {
  contactFallbackOutlets,
  groupOutletsByBrand,
  mapsHref,
  normalizePhone,
  outletsForWorld,
  waHref,
} from "../src/lib/outlets.js";

test("normalizePhone converts display numbers to wa.me digits", () => {
  assert.equal(normalizePhone("+62 852-8127-1988"), "6285281271988");
  assert.equal(normalizePhone("0813-2148-132"), "628132148132");
  assert.equal(normalizePhone("6281188887828"), "6281188887828");
  assert.equal(normalizePhone(""), null);
  assert.equal(normalizePhone(null), null);
});

test("waHref and mapsHref build safe outbound links", () => {
  const outlet = {
    whatsappDisplay: "+62 852-8127-1988",
    address: "Jl. Jalak Harupat No.19, Bogor",
    coords: { lat: -6.5938597, lng: 106.8035144 },
  };
  assert.equal(waHref(outlet), "https://wa.me/6285281271988");
  assert.equal(
    mapsHref(outlet),
    "https://www.google.com/maps/search/?api=1&query=-6.5938597,106.8035144"
  );
  assert.equal(
    mapsHref({ address: "Jl. Jalak Harupat No.19, Bogor" }),
    "https://www.google.com/maps/search/?api=1&query=Jl.%20Jalak%20Harupat%20No.19%2C%20Bogor"
  );
  assert.equal(waHref({}), null);
  assert.equal(mapsHref({}), null);
});

test("explicit outlets win over legacy fields and inactive outlets are hidden", () => {
  const world = {
    _id: "world-samsara",
    name: "Samsara",
    slug: "samsara",
    address: "Legacy address",
    whatsapp: "0811-000-000",
    outlets: [
      {
        _key: "bogor",
        label: "Bogor",
        city: "Bogor",
        address: "Jl. Jalak Harupat No.19",
        whatsappDisplay: "+62 852-8127-1988",
        whatsappNumber: "6285281271988",
        hours: [{ label: "Mon–Sat", value: "09:00–18:00" }],
        mapLat: -6.5938597,
        mapLng: 106.8035144,
        active: true,
      },
      {
        _key: "jakarta",
        label: "Jakarta",
        city: "Jakarta",
        address: "Jl. Contoh No.1",
        active: false,
      },
    ],
  };

  const outlets = outletsForWorld(world);
  assert.equal(outlets.length, 1);
  assert.equal(outlets[0].brand, "Samsara");
  assert.equal(outlets[0].brandHref, "/samsara");
  assert.equal(outlets[0].city, "Bogor");
  assert.equal(outlets[0].address, "Jl. Jalak Harupat No.19");
  assert.equal(outlets[0].coords.lat, -6.5938597);
  assert.equal(outlets[0].hours.length, 1);
});

test("a document without outlets still renders one legacy location", () => {
  const world = {
    name: "Svarga",
    slug: { current: "svarga" },
    address: "Jl. Raya Nagrak, Cisarua, Sukabumi",
    whatsapp: "0813-2148-132",
    mapLat: -6.85,
    mapLng: 106.9333,
  };
  const outlets = outletsForWorld(world);
  assert.equal(outlets.length, 1);
  assert.equal(outlets[0].city, "Sukabumi");
  assert.equal(outlets[0].whatsappNumber, "628132148132");
  assert.equal(outlets[0].hours.length, 2);
});

test("groupOutletsByBrand keeps the query order and groups outlets per brand", () => {
  const groups = groupOutletsByBrand([
    {
      id: "1",
      brand: "Samsara",
      brandSlug: "samsara",
      brandHref: "/samsara",
      city: "Bogor",
    },
    {
      id: "2",
      brand: "Samsara",
      brandSlug: "samsara",
      brandHref: "/samsara",
      city: "Jakarta",
    },
    {
      id: "3",
      brand: "Svarga",
      brandSlug: "svarga",
      brandHref: "/svarga",
      city: "Sukabumi",
    },
  ]);
  assert.deepEqual(
    groups.map((group) => [group.brand, group.outlets.length]),
    [
      ["Samsara", 2],
      ["Svarga", 1],
    ]
  );
  assert.equal(groups[0].brandHref, "/samsara");
});

test("contact fallback keeps the three established locations for an outage", () => {
  const outlets = contactFallbackOutlets();
  assert.equal(outlets.length, 3);
  assert.deepEqual(
    outlets.map((outlet) => outlet.brand),
    ["Samsara", "Svarga", "Acasa"]
  );
  assert.ok(outlets.every((outlet) => outlet.hours.length === 2));

  const brands = groupOutletsByBrand(outlets);
  assert.deepEqual(
    brands.map((brand) => brand.brand),
    ["Samsara", "Svarga", "Acasa"]
  );
});
