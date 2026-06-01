import { Link } from "@tanstack/react-router";
import cn from "classnames";
import styles from "./SearchLinks.module.css";

type SearchLinkItem = {
  label: string;
  value: string;
};

type SearchLinksProps = {
  items: SearchLinkItem[];
  searchKey: string;
  activeValue?: string;
  className?: string;
  ariaLabel?: string;
};

function SearchLinks({
  items,
  searchKey,
  activeValue,
  className,
  ariaLabel,
}: SearchLinksProps) {
  return (
    <nav
      className={cn(styles.nav, className)}
      aria-label={ariaLabel ?? "Links"}
    >
      {items.map((item) => {
        const isActive = item.value === activeValue;

        return (
          <Link
            key={item.value}
            to="."
            search={(prev) => ({
              ...(prev as Record<string, unknown>),
              [searchKey]: item.value,
            })}
            className={cn(styles.link, isActive && styles.linkActive)}
            aria-current={isActive ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export type { SearchLinkItem, SearchLinksProps };
export default SearchLinks;
