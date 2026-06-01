import { useMemo } from "react";
import { stringify } from "zipson";
import { useNavigate, useSearch } from "@tanstack/react-router";
import styles from "./ZoneFilterTags.module.css";
import { decodeSelectedByZone } from "../ZoneAgencyFilterPopup/zoneFilterPopupUtils";
import { ZoneFilterTagItem } from "./ZoneFilterTagItem";

export function ZoneFilterTags() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/" });

  const selectedByZoneFromUrl = useMemo(
    () => decodeSelectedByZone(search.sa),
    [search.sa],
  );

  const tags = useMemo(() => {
    if (!selectedByZoneFromUrl) return [];

    return Object.entries(selectedByZoneFromUrl)
      .map(([zoneName, agencyIds]) => ({
        zoneKey: zoneName,
        label: `${zoneName} (${agencyIds.length} agencies)`,
        selectedCount: agencyIds.length,
      }))
      .filter((zoneTag) => zoneTag.selectedCount > 0);
  }, [selectedByZoneFromUrl]);

  const handleClear = () => {
    navigate({
      to: "/",
      search: (prev) => {
        const next = { ...prev };
        delete next.sa;
        return next;
      },
    });
  };

  const handleRemoveZone = (zoneKey: string) => {
    if (!selectedByZoneFromUrl) return;

    const nextSelectedByZone = { ...selectedByZoneFromUrl };
    delete nextSelectedByZone[zoneKey];

    if (Object.keys(nextSelectedByZone).length === 0) {
      handleClear();
      return;
    }

    navigate({
      to: "/",
      search: (prev) => ({
        ...prev,
        sa: stringify(nextSelectedByZone),
      }),
    });
  };

  if (tags.length === 0) return null;

  return (
    <div className={styles.container}>
      <span className={styles.label}>Filter by:</span>

      <div className={styles.tags}>
        {tags.map((tag) => (
          <ZoneFilterTagItem
            key={tag.zoneKey}
            zoneKey={tag.zoneKey}
            label={tag.label}
            onRemove={handleRemoveZone}
          />
        ))}
      </div>

      <button
        type="button"
        className={styles.clearButton}
        onClick={handleClear}
      >
        Clear
      </button>
    </div>
  );
}
