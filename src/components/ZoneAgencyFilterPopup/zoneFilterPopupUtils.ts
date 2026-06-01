import { parse } from "zipson";
import type { Agency, Zone } from "../../types/zone";

export type CheckState = "checked" | "unchecked" | "indeterminate";

export type SelectedByZone = Record<string, string[]>;

export type FilteredZoneResult = {
  zone: Zone;
  matchedAgencies: Agency[];
};

export function getZoneKey(zone: Zone) {
  return zone.zoneName;
}

export function decodeSelectedByZone(
  encoded: string | undefined,
): SelectedByZone | null {
  if (!encoded) return null;

  try {
    const parsed = parse(encoded) as unknown;

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    return parsed as SelectedByZone;
  } catch {
    return null;
  }
}

export function buildSelectedByZone(
  selectedAgencyIds: string[],
  zones: Zone[],
): SelectedByZone {
  const selectedSet = new Set(selectedAgencyIds);

  return zones.reduce<SelectedByZone>((acc, zone) => {
    const zoneKey = getZoneKey(zone);

    acc[zoneKey] = zone.agencies
      .map((agency) => agency.agencyId)
      .filter((id) => selectedSet.has(id));

    return acc;
  }, {});
}

export function getCheckState(
  selectedCount: number,
  totalCount: number,
): CheckState {
  if (totalCount === 0) return "unchecked";
  if (selectedCount === 0) return "unchecked";
  if (selectedCount === totalCount) return "checked";
  return "indeterminate";
}

export function getSelectedCountInZone(selectedSet: Set<string>, zone: Zone) {
  return zone.agencies.reduce(
    (count, agency) => count + Number(selectedSet.has(agency.agencyId)),
    0,
  );
}
