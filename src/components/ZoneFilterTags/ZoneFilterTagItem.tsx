import styles from "./ZoneFilterTags.module.css";

type ZoneFilterTagItemProps = {
  zoneKey: string;
  label: string;
  onRemove: (zoneKey: string) => void;
};

export function ZoneFilterTagItem({
  zoneKey,
  label,
  onRemove,
}: ZoneFilterTagItemProps) {
  return (
    <div className={styles.tag}>
      <span>{label}</span>
      <button
        type="button"
        className={styles.removeButton}
        aria-label={`Remove ${label}`}
        onClick={() => onRemove(zoneKey)}
      >
        x
      </button>
    </div>
  );
}
