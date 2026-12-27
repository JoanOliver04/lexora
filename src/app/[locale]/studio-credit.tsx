import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

const yearInMadrid = new Intl.DateTimeFormat("es-ES", {
  year: "numeric",
  timeZone: "Europe/Madrid",
});

export function StudioCredit({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  const t = useTranslations("Home");
  const Container = children ? "div" : "p";

  return (
    <Container className={`text-sm leading-relaxed text-(--color-ink-muted) ${className}`}>
      <span className="block">{t("credit")}</span>
      {children}
      <small className="block text-xs">
        {t("copyright", { year: yearInMadrid.format(new Date()) })}
      </small>
    </Container>
  );
}
