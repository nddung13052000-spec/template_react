export type Agency = {
  agencyId: string;
  agencyName: string;
  agencyLeaderId: string;
  agencyLeaderName: string;
  agencyLeaderDesignation: string;
  agencyLeaderACode: string;
  agencyLeaderDivisionCode: string;
  agencyLeaderBranchCode: string;
  agencyLeaderUnitCode: string;
};

export type Zone = {
  id: string;
  partitionKey: string;
  entityName: string;
  zoneId: string;
  zoneName: string;
  agencies: Agency[];
  agencyCount: number;
};

export type Data = {
  data: Zone[];
};
