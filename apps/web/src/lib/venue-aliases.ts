/**
 * Band-scoped display aliases for venue names.
 *
 * Raw Supabase tables stay source-faithful (e.g. Everyday Companion's historic
 * venue names for Widespread Panic). This map rewrites display names at the
 * website read boundary without altering stored data or modeling inputs.
 *
 * Keys inside each band's record are matched case-insensitively after trimming
 * surrounding whitespace.
 */
export const VENUE_DISPLAY_ALIASES: Record<
  string,
  Readonly<Record<string, string>>
> = {
  goose: {},
  eggy: {},
  phish: {},
  wsp: {
    // Everyday Companion lists Bojangles Coliseum (Charlotte, NC) under its historic name.
    "Independence Arena": "Bojangles Coliseum",
  },
  billy: {},
  um: {},
};

function normalizeLookupKey(value: string): string {
  return value.trim().toLowerCase();
}

const NORMALIZED_VENUE_ALIASES: ReadonlyMap<string, ReadonlyMap<string, string>> =
  new Map(
    Object.entries(VENUE_DISPLAY_ALIASES).map(([band, aliases]) => [
      normalizeLookupKey(band),
      new Map(
        Object.entries(aliases).map(([sourceName, displayName]) => [
          normalizeLookupKey(sourceName),
          displayName,
        ]),
      ),
    ]),
  );

/**
 * Resolves a source venue name to its configured display alias for `band`.
 * Returns the original `venueName` unchanged when no band-specific alias exists.
 */
export function resolveVenueDisplayName(
  band: string | undefined,
  venueName: string | null,
): string | null {
  if (!venueName) {
    return null;
  }

  if (!band) {
    return venueName;
  }

  const bandAliases = NORMALIZED_VENUE_ALIASES.get(normalizeLookupKey(band));
  if (!bandAliases) {
    return venueName;
  }

  return bandAliases.get(normalizeLookupKey(venueName)) ?? venueName;
}
