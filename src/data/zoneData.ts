import type { Agency, Data } from "../types/zone";

const zoneSeeds = [
  { zoneId: "Z1", zoneName: "Zone 1", agencyCount: 50 },
  { zoneId: "Z2", zoneName: "Zone 2", agencyCount: 33 },
  { zoneId: "Z3", zoneName: "Zone 3", agencyCount: 40 },
  { zoneId: "Z4", zoneName: "Zone 4", agencyCount: 52 },
  { zoneId: "Z5", zoneName: "Zone 5", agencyCount: 12 },
  { zoneId: "Z6", zoneName: "Zone 6", agencyCount: 12 },
  { zoneId: "Z7", zoneName: "Zone 7", agencyCount: 2 },
];

const designations = ["SRD", "RD", "UM", "BM"];

function createAgencies(
  zoneId: string,
  zoneName: string,
  count: number,
): Agency[] {
  return Array.from({ length: count }, (_, index) => {
    const agencyOrdinal = index + 1;

    return {
      agencyId: `${zoneId}-A${agencyOrdinal}`,
      agencyName: `Agency ${agencyOrdinal} ${zoneName}`,
      agencyLeaderId: `${zoneId}-L${agencyOrdinal}`,
      agencyLeaderName: `Leader ${agencyOrdinal}`,
      agencyLeaderDesignation: designations[index % designations.length],
      agencyLeaderACode: `A${String(1000 + agencyOrdinal)}`,
      agencyLeaderDivisionCode: `D${String((agencyOrdinal % 9) + 1)}`,
      agencyLeaderBranchCode: `B${String((agencyOrdinal % 7) + 1)}`,
      agencyLeaderUnitCode: `U${String((agencyOrdinal % 5) + 1)}`,
    };
  });
}

export const zoneData: Data = {
  data: zoneSeeds.map((seed, index) => ({
    id: `zone-row-${index + 1}`,
    partitionKey: "zone",
    entityName: "Zone",
    zoneId: seed.zoneId,
    zoneName: seed.zoneName,
    agencies: createAgencies(seed.zoneId, seed.zoneName, seed.agencyCount),
    agencyCount: seed.agencyCount,
  })),
};
