import { NextIntlClientProvider } from "next-intl";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";

import es from "../../../messages/es.json";
import { StudioCredit } from "./studio-credit";

afterEach(() => {
  vi.useRealTimers();
});

it("updates the copyright at midnight in Madrid without a rebuild", () => {
  vi.useFakeTimers();
  const renderCredit = () =>
    renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <StudioCredit />
      </NextIntlClientProvider>,
    );

  vi.setSystemTime(new Date("2026-12-31T22:59:59Z"));
  expect(renderCredit()).toContain("© 2026 JVOR Studios");
  vi.setSystemTime(new Date("2026-12-31T23:00:00Z"));
  expect(renderCredit()).toContain("© 2027 JVOR Studios");
});
