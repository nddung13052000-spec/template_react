import styles from "./ZoneAgencyFilterPopup.module.css";
import type { Agency, Zone } from "../../types/zone";
import { Checkbox } from "../Checkbox/Checkbox";
import { getCheckState, getSelectedCountInZone } from "./zoneFilterPopupUtils";

type ZoneDetailViewProps = {
  activeZone: Zone | null;
  isSearchMode: boolean;
  draftSelectedSet: Set<string>;
  filteredAgencies: Agency[];
  onBack: () => void;
  onToggleZone: (zone: Zone) => void;
  onToggleAgency: (agencyId: string) => void;
};

export function ZoneDetailView({
  activeZone,
  isSearchMode,
  draftSelectedSet,
  filteredAgencies,
  onBack,
  onToggleZone,
  onToggleAgency,
}: ZoneDetailViewProps) {
  if (!activeZone) return null;

  const selectedCount = getSelectedCountInZone(draftSelectedSet, activeZone);
  const zoneState = getCheckState(selectedCount, activeZone.agencyCount);

  return (
    <div className={styles.detailView}>
      <div className={styles.row}>
        <div className={styles.leftSection}>
          <button
            type="button"
            className={styles.backButton}
            aria-label="Back to zone list"
            onClick={onBack}
          >
            &lt;
          </button>

          {isSearchMode ? (
            <span className={styles.primaryText}>{activeZone.zoneName}</span>
          ) : (
            <Checkbox
              checked={zoneState === "checked"}
              indeterminate={zoneState === "indeterminate"}
              aria-label={`Select all agencies in ${activeZone.zoneName}`}
              onChange={() => onToggleZone(activeZone)}
            >
              <span className={styles.primaryText}>{activeZone.zoneName}</span>
            </Checkbox>
          )}
        </div>

        <span className={styles.countText}>
          {selectedCount} / {activeZone.agencyCount}
        </span>
      </div>

      {filteredAgencies.length === 0 ? (
        <p className={styles.emptyState}>No Results Found</p>
      ) : (
        <ul className={styles.rowList}>
          {filteredAgencies.map((agency) => {
            const checked = draftSelectedSet.has(agency.agencyId);

            return (
              <li key={agency.agencyId} className={styles.rowIndented}>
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
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
