import { useEffect, useMemo, useState } from "react";
import { stringify } from "zipson";
import { useNavigate, useSearch } from "@tanstack/react-router";
import styles from "./ZoneAgencyFilterPopup.module.css";
import { zoneData } from "../../data/zoneData";
import type { Agency, Zone } from "../../types/zone";
import { ZoneAgencyFilterControls } from "./ZoneAgencyFilterControls";
import { ZonesListView } from "./ZonesListView";
import { ZoneDetailView } from "./ZoneDetailView";
import { ZoneAgencyFilterFooter } from "./ZoneAgencyFilterFooter";
import {
  buildSelectedByZone,
  decodeSelectedByZone,
  getCheckState,
  type FilteredZoneResult,
} from "./zoneFilterPopupUtils";

type ViewMode = "zones" | "zone-detail";

type ZoneAgencyFilterPopupProps = {
  open: boolean;
  title?: string;
  zones?: Zone[];
  initialSelectedAgencyIds?: string[];
  onClose: () => void;
  onConfirm?: (selectedAgencyIds: string[]) => void;
};

export function ZoneAgencyFilterPopup({
  open,
  title = "Filter",
  zones,
  initialSelectedAgencyIds,
  onClose,
  onConfirm,
}: ZoneAgencyFilterPopupProps) {
  const navigate = useNavigate();
  const search = useSearch({ from: "/" });
  const [viewMode, setViewMode] = useState<ViewMode>("zones");
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const [draftSelectedSet, setDraftSelectedSet] = useState<Set<string>>(
    new Set(),
  );
  const [searchInput, setSearchInput] = useState("");
  const [searchedText, setSearchedText] = useState("");

  const resolvedZones = zones ?? zoneData.data;

  const allAgencyIds = useMemo(
    () =>
      resolvedZones.flatMap((zone) =>
        zone.agencies.map((agency) => agency.agencyId),
      ),
    [resolvedZones],
  );

  const internalInitialSelectedAgencyIds = useMemo(() => {
    const selectedByZoneFromUrl = decodeSelectedByZone(search.sa);

    if (!selectedByZoneFromUrl) {
      return allAgencyIds;
    }

    return Object.values(selectedByZoneFromUrl).flat();
  }, [search.sa, allAgencyIds]);

  const resolvedInitialSelectedAgencyIds =
    initialSelectedAgencyIds ?? internalInitialSelectedAgencyIds;

  const selectedCountAll = useMemo(
    () =>
      allAgencyIds.reduce(
        (count, id) => count + Number(draftSelectedSet.has(id)),
        0,
      ),
    [allAgencyIds, draftSelectedSet],
  );

  const selectAllState = getCheckState(selectedCountAll, allAgencyIds.length);

  const activeZone = useMemo(
    () => resolvedZones.find((zone) => zone.zoneId === activeZoneId) ?? null,
    [resolvedZones, activeZoneId],
  );

  const normalizedInput = searchInput.trim();
  const isSearchEnabled =
    normalizedInput.length > 0 && normalizedInput !== searchedText;
  const isSearchMode = searchedText.length > 0;

  useEffect(() => {
    if (!open) return;

    setViewMode("zones");
    setActiveZoneId(null);
    setSearchInput("");
    setSearchedText("");
    setDraftSelectedSet(new Set(resolvedInitialSelectedAgencyIds));
  }, [open, resolvedInitialSelectedAgencyIds]);

  if (!open) return null;

  const keyword = searchedText.toLowerCase();

  const filteredZonesWithAgencies: FilteredZoneResult[] = keyword
    ? resolvedZones
        .map((zone) => {
          const matchedAgencies = zone.agencies.filter(
            (agency) =>
              agency.agencyName.toLowerCase().includes(keyword) ||
              agency.agencyId.toLowerCase().includes(keyword),
          );

          return {
            zone,
            matchedAgencies,
          };
        })
        .filter(({ zone, matchedAgencies }) => {
          const zoneMatch =
            zone.zoneName.toLowerCase().includes(keyword) ||
            zone.zoneId.toLowerCase().includes(keyword);

          return zoneMatch || matchedAgencies.length > 0;
        })
    : resolvedZones.map((zone) => ({
        zone,
        matchedAgencies: zone.agencies,
      }));

  const filteredAgencies: Agency[] =
    activeZone && keyword
      ? activeZone.agencies.filter(
          (agency) =>
            agency.agencyName.toLowerCase().includes(keyword) ||
            agency.agencyId.toLowerCase().includes(keyword),
        )
      : (activeZone?.agencies ?? []);

  const handleToggleAll = () => {
    setDraftSelectedSet((prev) => {
      const selectedCount = allAgencyIds.reduce(
        (count, id) => count + Number(prev.has(id)),
        0,
      );

      if (selectedCount === allAgencyIds.length) {
        return new Set();
      }

      return new Set(allAgencyIds);
    });
  };

  const handleToggleZone = (zone: Zone) => {
    const zoneAgencyIds = zone.agencies.map((agency) => agency.agencyId);

    setDraftSelectedSet((prev) => {
      const next = new Set(prev);
      const selectedInZone = zoneAgencyIds.reduce(
        (count, id) => count + Number(next.has(id)),
        0,
      );

      if (selectedInZone === zoneAgencyIds.length) {
        zoneAgencyIds.forEach((id) => next.delete(id));
      } else {
        zoneAgencyIds.forEach((id) => next.add(id));
      }

      return next;
    });
  };

  const handleToggleAgency = (agencyId: string) => {
    setDraftSelectedSet((prev) => {
      const next = new Set(prev);

      if (next.has(agencyId)) {
        next.delete(agencyId);
      } else {
        next.add(agencyId);
      }

      return next;
    });
  };

  const handleSearch = () => {
    if (!isSearchEnabled) return;

    setSearchedText(normalizedInput);
  };

  const handleConfirm = () => {
    const nextSelectedAgencyIds = Array.from(draftSelectedSet);

    if (onConfirm) {
      onConfirm(nextSelectedAgencyIds);
      return;
    }

    if (nextSelectedAgencyIds.length === allAgencyIds.length) {
      navigate({
        to: "/",
        search: (prev) => {
          const next = { ...prev };
          delete next.sa;
          return next;
        },
      });
      onClose();
      return;
    }

    const nextSelectedByZone = buildSelectedByZone(
      nextSelectedAgencyIds,
      resolvedZones,
    );

    navigate({
      to: "/",
      search: (prev) => ({
        ...prev,
        sa: stringify(nextSelectedByZone),
      }),
    });
    onClose();
  };

  return (
    <div className={styles.overlay} role="presentation">
      <div
        className={styles.popup}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Close filter popup"
            onClick={onClose}
          >
            x
          </button>
        </header>

        <ZoneAgencyFilterControls
          isSearchMode={isSearchMode}
          selectAllState={selectAllState}
          onToggleAll={handleToggleAll}
          searchInput={searchInput}
          isSearchEnabled={isSearchEnabled}
          onSearchInputChange={setSearchInput}
          onSearch={handleSearch}
        />

        <section className={styles.content}>
          {viewMode === "zones" ? (
            <ZonesListView
              filteredZonesWithAgencies={filteredZonesWithAgencies}
              isSearchMode={isSearchMode}
              draftSelectedSet={draftSelectedSet}
              onToggleZone={handleToggleZone}
              onToggleAgency={handleToggleAgency}
              onOpenZoneDetail={(zoneId) => {
                setActiveZoneId(zoneId);
                setViewMode("zone-detail");
              }}
            />
          ) : activeZone ? (
            <ZoneDetailView
              activeZone={activeZone}
              isSearchMode={isSearchMode}
              draftSelectedSet={draftSelectedSet}
              filteredAgencies={filteredAgencies}
              onBack={() => setViewMode("zones")}
              onToggleZone={handleToggleZone}
              onToggleAgency={handleToggleAgency}
            />
          ) : null}
        </section>

        <ZoneAgencyFilterFooter
          selectedCountAll={selectedCountAll}
          totalAgencyCount={allAgencyIds.length}
          onClose={onClose}
          onConfirm={handleConfirm}
        />
      </div>
    </div>
  );
}
