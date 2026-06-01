import styles from "./ZoneAgencyFilterPopup.module.css";

type ZoneAgencyFilterFooterProps = {
  selectedCountAll: number;
  totalAgencyCount: number;
  onClose: () => void;
  onConfirm: () => void;
};

export function ZoneAgencyFilterFooter({
  selectedCountAll,
  totalAgencyCount,
  onClose,
  onConfirm,
}: ZoneAgencyFilterFooterProps) {
  return (
    <footer className={styles.footer}>
      <p className={styles.footerCount}>
        Selected: <strong>{selectedCountAll}</strong> / {totalAgencyCount}{" "}
        Agencies
      </p>

      <div className={styles.footerActions}>
        <button type="button" className={styles.cancelButton} onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className={styles.confirmButton}
          onClick={onConfirm}
        >
          Confirm
        </button>
      </div>
    </footer>
  );
}
