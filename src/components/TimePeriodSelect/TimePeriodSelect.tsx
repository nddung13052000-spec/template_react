import { format, getMonth, startOfMonth, subMonths, subYears } from "date-fns";
import cn from "classnames";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../Select/select";
import styles from "./TimePeriodSelect.module.css";
import { enUS, zhCN } from "date-fns/locale";

const localeMap = {
  en: enUS,
  zh: zhCN,
};

type TimePeriodSelectProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  className?: string;
  containerClassName?: string;
  now?: Date;
};

type TimePeriodOption = {
  value: string;
  label: string;
};

function formatMonthYearLabel(date: Date) {
  return format(date, "MMM ''yy", { locale: localeMap.zh });
}

function buildTimePeriodOptions(now: Date): TimePeriodOption[] {
  const currentMonthStart = startOfMonth(now);
  const currentMonthIndex = getMonth(currentMonthStart);
  const currentYearSuffix = format(currentMonthStart, "''yy", {
    locale: localeMap.zh,
  });

  const previousMonth = subMonths(currentMonthStart, 1);
  const lastYearSuffix = format(subYears(currentMonthStart, 1), "''yy", {
    locale: localeMap.zh,
  });

  const ytdRange =
    currentMonthIndex === 0
      ? `Jan ${currentYearSuffix}`
      : `Jan - ${formatMonthYearLabel(currentMonthStart)}`;

  const completedMonthsRange =
    currentMonthIndex <= 1
      ? `Jan ${currentYearSuffix}`
      : `Jan - ${formatMonthYearLabel(previousMonth)}`;

  const recentCompletedMonths = Array.from({ length: 11 }, (_, index) => {
    const monthDate = subMonths(currentMonthStart, index + 1);
    return {
      value: `month-${format(monthDate, "yyyy-MM")}`,
      label: formatMonthYearLabel(monthDate),
    };
  });

  return [
    {
      value: "mtd",
      label: `MTD (${formatMonthYearLabel(currentMonthStart)})`,
    },
    {
      value: "ytd",
      label: `YTD (${ytdRange})`,
    },
    {
      value: "completed-months-this-year",
      label: `Completed Months This Year (${completedMonthsRange})`,
    },
    {
      value: "full-year-last-year",
      label: `Full Year Last Year (Jan - Dec ${lastYearSuffix})`,
    },
    ...recentCompletedMonths,
  ];
}

export function TimePeriodSelect({
  value,
  defaultValue,
  onValueChange,
  name,
  className,
  containerClassName,
  now,
}: TimePeriodSelectProps) {
  const options = buildTimePeriodOptions(now ?? new Date());
  const initialValue = defaultValue ?? options[0]?.value ?? "";

  return (
    <div className={cn(styles.container, containerClassName)}>
      <div className={styles.inner}>
        <p className={styles.title}>Time Period</p>
        <Select
          value={value}
          defaultValue={value === undefined ? initialValue : undefined}
          onValueChange={onValueChange}
          name={name}
          className={cn(styles.selectRoot, className)}
        >
          <SelectTrigger className={styles.selectTrigger}>
            <SelectValue placeholder="Select time period" />
          </SelectTrigger>
          <SelectContent className={styles.selectContent}>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className={styles.selectItem}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
