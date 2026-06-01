import styles from "./ZoneAgencyFilterPopup.module.css";
import type { Zone } from "../../types/zone";
import { Checkbox } from "../Checkbox/Checkbox";
import {
  getCheckState,
  getSelectedCountInZone,
  type FilteredZoneResult,
} from "./zoneFilterPopupUtils";

type ZonesListViewProps = {
  filteredZonesWithAgencies: FilteredZoneResult[];
  isSearchMode: boolean;
  draftSelectedSet: Set<string>;
  onToggleZone: (zone: Zone) => void;
  onToggleAgency: (agencyId: string) => void;
  onOpenZoneDetail: (zoneId: string) => void;
};

export function ZonesListView({
  filteredZonesWithAgencies,
  isSearchMode,
  draftSelectedSet,
  onToggleZone,
  onToggleAgency,
  onOpenZoneDetail,
}: ZonesListViewProps) {
  if (filteredZonesWithAgencies.length === 0) {
    return <p className={styles.emptyState}>No Results Found</p>;
  }

  return (
    <ul className={styles.rowList}>
      {filteredZonesWithAgencies.map(({ zone, matchedAgencies }) => {
        const selectedInZone = getSelectedCountInZone(draftSelectedSet, zone);
        const totalInZone = zone.agencyCount;
        const zoneState = getCheckState(selectedInZone, totalInZone);

        return (
          <li key={zone.zoneId}>
            <div className={styles.row}>
              {isSearchMode ? (
                <div className={styles.zoneSearchSummary}>
                  <span className={styles.primaryText}>{zone.zoneName}</span>
                  <span className={styles.countText}>
                    {selectedInZone} / {totalInZone}
                  </span>
                </div>
              ) : (
                <Checkbox
                  className={styles.leftSection}
                  checked={zoneState === "checked"}
                  indeterminate={zoneState === "indeterminate"}
                  aria-label={`Select agencies in ${zone.zoneName}`}
                  onChange={() => onToggleZone(zone)}
                >
                  <span className={styles.primaryText}>{zone.zoneName}</span>
                </Checkbox>
              )}

              {!isSearchMode ? (
                <div className={styles.rightSection}>
                  <span className={styles.countText}>
                    {selectedInZone} / {totalInZone}
                  </span>
                  <button
                    type="button"
                    className={styles.drillButton}
                    aria-label={`View ${zone.zoneName} details`}
                    onClick={() => onOpenZoneDetail(zone.zoneId)}
                  >
                    &gt;
                  </button>
                </div>
              ) : null}
            </div>

            {isSearchMode
              ? matchedAgencies.map((agency) => {
                  const checked = draftSelectedSet.has(agency.agencyId);

                  return (
                    <div key={agency.agencyId} className={styles.row}>
                      <Checkbox
                        className={styles.leftSection}
                        checked={checked}
                        onChange={() => onToggleAgency(agency.agencyId)}
                        aria-label={`Select agency ${agency.agencyName}`}
                      >
                        <span className={styles.primaryText}>
                          {agency.agencyName}
                        </span>
                      </Checkbox>
                    </div>
                  );
                })
              : null}
          </li>
        );
      })}
    </ul>
  );
}
