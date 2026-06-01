import { useMemo, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import styles from "./App.module.css";
import { ZoneAgencyFilterPopup } from "./components/ZoneAgencyFilterPopup/ZoneAgencyFilterPopup";
import { ZoneFilterTags } from "./components/ZoneFilterTags/ZoneFilterTags";
import {
  buildSelectedByZone,
  decodeSelectedByZone,
} from "./components/ZoneAgencyFilterPopup/zoneFilterPopupUtils";
import { zoneData } from "./data/zoneData";

const ALL_SELECTED_SUMMARY = "All agencies selected";

function App() {
  const search = useSearch({ from: "/" });
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const zones = zoneData.data;

  const allAgencyIds = useMemo(
    () =>
      zones.flatMap((zone) => zone.agencies.map((agency) => agency.agencyId)),
    [zones],
  );

  const selectedByZone = useMemo(
    () =>
      decodeSelectedByZone(search.sa) ??
      buildSelectedByZone(allAgencyIds, zones),
    [search.sa, allAgencyIds, zones],
  );

  const selectedAgencyIds = useMemo(
    () => Object.values(selectedByZone).flat(),
    [selectedByZone],
  );

  const selectedSummary =
    selectedAgencyIds.length === allAgencyIds.length
      ? ALL_SELECTED_SUMMARY
      : `${selectedAgencyIds.length} / ${allAgencyIds.length} agencies selected`;

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <h1 className={styles.title}>Zone Filter Popup</h1>
        <p className={styles.subtitle}>
          Default state is select all. Confirm stores selected agencies on URL.
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.openButton}
            onClick={() => setIsPopupOpen(true)}
          >
            Open Filter Popup
          </button>
        </div>

        <p className={styles.summary}>{selectedSummary}</p>

        <ZoneFilterTags />
      </section>

      <ZoneAgencyFilterPopup
        open={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
      />
    </main>
  );
}

export default App;
