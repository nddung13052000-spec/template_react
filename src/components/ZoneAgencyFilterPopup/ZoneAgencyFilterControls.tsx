import styles from "./ZoneAgencyFilterPopup.module.css";
import { Checkbox } from "../Checkbox/Checkbox";
import type { CheckState } from "./zoneFilterPopupUtils";

type ZoneAgencyFilterControlsProps = {
  isSearchMode: boolean;
  selectAllState: CheckState;
  onToggleAll: () => void;
  searchInput: string;
  isSearchEnabled: boolean;
  onSearchInputChange: (value: string) => void;
  onSearch: () => void;
};

export function ZoneAgencyFilterControls({
  isSearchMode,
  selectAllState,
  onToggleAll,
  searchInput,
  isSearchEnabled,
  onSearchInputChange,
  onSearch,
}: ZoneAgencyFilterControlsProps) {
  return (
    <div
      className={`${styles.controls} ${isSearchMode ? styles.controlsSearchMode : ""}`}
    >
      {!isSearchMode ? (
        <Checkbox
          className={styles.selectAllLabel}
          checked={selectAllState === "checked"}
          indeterminate={selectAllState === "indeterminate"}
          aria-label="Select all zones and agencies"
          onChange={onToggleAll}
        >
          <span>Select All Zones</span>
        </Checkbox>
      ) : null}

      <div
        className={`${styles.searchGroup} ${isSearchMode ? styles.searchGroupFull : ""}`}
      >
        <input
          className={styles.searchInput}
          type="text"
          value={searchInput}
          placeholder="Search by name / ID"
          onChange={(event) => onSearchInputChange(event.target.value)}
        />
        <button
          type="button"
          className={styles.searchButton}
          disabled={!isSearchEnabled}
          onClick={onSearch}
        >
          Search
        </button>
      </div>
    </div>
  );
}
