import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

import { StudioCredit } from "./studio-credit";
import styles from "./public-chrome.module.css";

const linkClass =
  "inline-flex min-h-11 min-w-11 items-center text-sm text-(--color-accent) underline underline-offset-4";

export function StudioFooter() {
  const privacy = useTranslations("Privacy");
  const terms = useTranslations("Terms");

  return (
    <StudioCredit className={styles["credit"] ?? ""}>
      <nav aria-label={terms("navigation")} className="flex flex-wrap items-center gap-x-5">
        <Link href="/privacy" className={linkClass}>
          {privacy("title")}
        </Link>
        <Link href="/terms" className={linkClass}>
          {terms("title")}
        </Link>
      </nav>
    </StudioCredit>
  );
}
