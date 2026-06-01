import styles from "./MilestoneProgress.module.css";
import cn from "classnames";

type MilestoneProgressVariant = "danger" | "warning" | "success";

type MilestoneProgressProps = {
  label: string;
  progress: number;
  variant: MilestoneProgressVariant;
};

const clampProgress = (value: number) => {
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
};

function MilestoneProgress({
  label,
  progress,
  variant,
}: MilestoneProgressProps) {
  const normalizedProgress = clampProgress(progress);
  const isZeroProgress = normalizedProgress === 0;

  return (
    <div className={styles.wrapper}>
      {!isZeroProgress && (
        <div className={cn(styles.pill, styles[variant])} title={label}>
          {label}
        </div>
      )}

      <div className={styles.track}>
        {!isZeroProgress && (
          <>
            <div
              className={cn(styles.fill, styles[variant])}
              style={{ width: `${normalizedProgress}%` }}
            />
            <span
              className={cn(styles.dot, styles[variant])}
              aria-hidden="true"
            />
          </>
        )}
      </div>
    </div>
  );
}

export type { MilestoneProgressProps, MilestoneProgressVariant };
export default MilestoneProgress;
