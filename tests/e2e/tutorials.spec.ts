import { expect, test } from "@playwright/test";
import enMessages from "../../messages/en.json";
import esMessages from "../../messages/es.json";
import { audit } from "./a11y-audit";
import { completeOnboarding, signUp } from "./helpers";
import { assertStudyLayout } from "./study-layout";

test("the help route keeps the private entry gate", async ({ page }) => {
  await page.goto("/es/app/help");
  await expect(page).toHaveURL("/es/login?next=%2Fes%2Fapp%2Fhelp");
});

for (const locale of ["es", "en"] as const) {
  test(`first session guide, sample card and contextual tutorials (${locale})`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    const es = locale === "es";
    const messages = es ? esMessages : enMessages;
    const helpPath = `/${locale}/app/help`;
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await signUp(page);
    await completeOnboarding(page, { uiLocale: locale });
    await page
      .getByRole("link", { name: es ? "Guía rápida de Lexora" : "Quick guide to Lexora" })
      .click();
    await expect(page).toHaveURL(helpPath);
    const guide = page.getByRole("main");
    await expect(
      guide.getByRole("heading", { name: es ? "Tu primera sesión" : "Your first session" }),
    ).toBeVisible();
    const topicLinks = guide.getByRole("navigation", { name: messages.Tutorials.topicsLabel });
    await expect(topicLinks.getByRole("link")).toHaveCount(9);

    await guide
      .getByRole("link", { name: es ? "Haz un repaso" : "Review a card", exact: true })
      .click();
    await expect(page).toHaveURL(`${helpPath}#tutorial-study`);
    const example = guide.getByRole("region", {
      name: es ? "Prueba una tarjeta de ejemplo" : "Try a sample card",
    });
    const answer = example.getByText("Borrow", { exact: true });
    await expect(answer).toBeHidden();
    const reveal = example.locator("summary");
    await reveal.focus();
    await page.keyboard.press("Enter");
    await expect(answer).toBeVisible();
    await expect(example.getByText(es ? "Otra vez" : "Again", { exact: true })).toBeVisible();
    // At 200% text size the full guide can exceed browser screenshot limits.
    await assertStudyLayout(page, info, `tutorials-${locale}`, { fullPageScreenshot: false });
    await audit(page, info, `tutorials-${locale}`);
    await page.screenshot({
      path: info.outputPath(`tutorials-${locale}.png`),
      animations: "disabled",
    });

    await guide
      .getByRole("link", { name: es ? "Preparar una sesión" : "Prepare a session" })
      .click();
    await expect(page).toHaveURL(`/${locale}/app/study`);
    const studyHint = page
      .getByRole("main")
      .locator("details")
      .filter({
        hasText: es ? "Cómo hacer un repaso" : "How to review a card",
      });
    await expect(studyHint).not.toHaveAttribute("open");
    await studyHint.locator("summary").click();
    await expect(studyHint.getByRole("listitem")).toHaveCount(4);
    await expect(studyHint.getByRole("listitem").first()).toBeVisible();
    await expect(page).toHaveURL(`/${locale}/app/study`);

    const destinations = {
      library: ["/decks#new-deck", messages.Library.createHeading],
      freeStudy: ["/app/study/free", messages.FreeStudy.title],
      import: ["/import", messages.Import.title],
      skills: ["/import/eoi", messages.Eoi.studio],
      progress: ["/app/statistics", messages.Statistics.title],
      courses: ["/app/courses", messages.Courses.title],
      preferences: ["/app/settings", messages.Settings.title],
      data: ["/app/settings#export-title", messages.DataExport.title],
    } as const;
    for (const topic of Object.keys(destinations) as (keyof typeof destinations)[]) {
      const { label, title, action, steps } = messages.Tutorials.topics[topic];
      const [path, heading] = destinations[topic];
      await page.goto(helpPath);
      await topicLinks.getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(`${helpPath}#tutorial-${topic}`);
      const section = guide.getByRole("region", { name: title, exact: true });
      await expect(section.getByRole("listitem")).toHaveCount(Object.keys(steps).length);
      await section.getByRole("link", { name: action, exact: true }).click();
      await expect(page).toHaveURL(`/${locale}${path}`);
      await expect(
        page.getByRole("main").getByRole("heading", { name: heading, exact: true }),
      ).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: messages.DataRestore.title })).toBeVisible();

    await page.goto(`/${locale}/import`);
    const importHint = page
      .getByRole("main")
      .locator("details")
      .filter({
        hasText: es ? "Cómo importar tarjetas" : "How to import cards",
      });
    await importHint.locator("summary").click();
    await expect(importHint.getByRole("listitem").last()).toBeVisible();
    await expect(page.locator('input[type="file"]')).toBeVisible();
    await expect(page).toHaveURL(`/${locale}/import`);
    expect(pageErrors).toEqual([]);
  });
}
