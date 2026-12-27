import { ThemeToggle } from "@/shared/presentation/theme/theme-toggle";
import { LocaleSwitcher } from "./locale-switcher";
import styles from "./public-chrome.module.css";

export function PublicTools() {
  return (
    <div className={styles["tools"]}>
      <LocaleSwitcher />
      <ThemeToggle compact />
    </div>
  );
}
