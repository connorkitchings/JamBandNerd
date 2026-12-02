import assert from "node:assert/strict";
import test from "node:test";

import { getVenueNameFromRow } from "../../src/lib/data/parsers.ts";
import { buildShowDetails } from "../../src/lib/next-show.ts";
import {
  resolveVenueDisplayName,
  VENUE_DISPLAY_ALIASES,
} from "../../src/lib/venue-aliases.ts";

test("VENUE_DISPLAY_ALIASES defines an entry for every known band", () => {
  for (const band of ["goose", "eggy", "phish", "wsp", "billy", "um"]) {
    assert.ok(
      band in VENUE_DISPLAY_ALIASES,
      `Expected band "${band}" to have a venue alias table`,
    );
  }
});

test("resolveVenueDisplayName maps WSP Independence Arena to Bojangles Coliseum", () => {
  assert.equal(
    resolveVenueDisplayName("wsp", "Independence Arena"),
    "Bojangles Coliseum",
  );
  assert.equal(
    resolveVenueDisplayName("WSP", "  independence arena  "),
    "Bojangles Coliseum",
  );
});

test("resolveVenueDisplayName scopes aliases to the configured band", () => {
  assert.equal(
    resolveVenueDisplayName("goose", "Independence Arena"),
    "Independence Arena",
  );
  assert.equal(
    resolveVenueDisplayName("phish", "Independence Arena"),
    "Independence Arena",
  );
  assert.equal(
    resolveVenueDisplayName(undefined, "Independence Arena"),
    "Independence Arena",
  );
  assert.equal(resolveVenueDisplayName("wsp", "Red Rocks Amphitheatre"), "Red Rocks Amphitheatre");
  assert.equal(resolveVenueDisplayName("wsp", null), null);
});

test("buildShowDetails resolves display alias while preserving raw source venue_name", () => {
  const row = {
    show_id: 22497,
    show_date: "2026-12-30",
    venue_name: "Independence Arena",
    city: "Charlotte",
    state: "NC",
  };

  const wspDetails = buildShowDetails(row, "wsp");
  assert.equal(wspDetails.venueName, "Bojangles Coliseum");
  assert.equal(wspDetails.raw.venue_name, "Independence Arena");
  assert.equal(wspDetails.city, "Charlotte");
  assert.equal(wspDetails.state, "NC");

  const gooseDetails = buildShowDetails(row, "goose");
  assert.equal(gooseDetails.venueName, "Independence Arena");
});

test("getVenueNameFromRow applies band-scoped display alias", () => {
  const row = { venue_name: "Independence Arena" };
  assert.equal(getVenueNameFromRow(row, "wsp"), "Bojangles Coliseum");
  assert.equal(getVenueNameFromRow(row, "phish"), "Independence Arena");
  assert.equal(getVenueNameFromRow(row), "Independence Arena");
});
