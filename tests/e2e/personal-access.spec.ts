import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { PASSWORD, uniqueEmail } from "./helpers";
import { audit } from "./a11y-audit";
import { localBackend } from "./local-backend";
test.skip(
  process.env["LEXORA_TEST_PERSONAL_ACCESS"] !== "1",
  "Separate closed-registration production build",
);

for (const locale of ["es", "en"] as const)
  test(`closed registration preserves existing login (${locale})`, async ({ page }, info) => {
    const { url, publishableKey } = localBackend();
    const client = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const email = uniqueEmail("personal-existing");
    const fixture = await client.auth.signUp({ email, password: PASSWORD });
    if (fixture.error) throw fixture.error;
    await client.auth.signOut();
    await page.goto(`/${locale}/signup`);
    await expect(
      page.getByRole("heading", { name: locale === "es" ? "Acceso personal" : "Personal access" }),
    ).toBeVisible();
    const demo = page.getByRole("link", {
      name: locale === "es" ? "Probar la demo sin registro" : "Try the demo without an account",
      exact: true,
    });
    await expect(demo).toHaveAttribute("href", `/${locale}/demo`);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    await audit(page, info, "closed-registration");
    await page.goto(`/${locale}/login`);
    await expect(page.locator('a[href$="/signup"]')).toHaveCount(0);
    await expect(demo).toHaveAttribute("href", `/${locale}/demo`);
    await audit(page, info, "personal-login");
    await page.locator('[name="email"]').fill(email);
    await page.locator('[name="password"]').fill(PASSWORD);
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(`/${locale}`);
    const header = page.getByRole("banner");
    await expect(header.getByRole("combobox")).toHaveCount(2);
    await expect(page.locator("footer span + nav + small")).toBeVisible();
    const viewport = page.viewportSize()!;
    for (const width of [320, 360, 393, 430]) {
      await page.setViewportSize({ width, height: 800 });
      const brand = await header.getByRole("link", { name: "Lexora", exact: true }).boundingBox();
      const theme = await header
        .getByRole("combobox", { name: locale === "es" ? "Tema" : "Theme" })
        .boundingBox();
      const logout = await header.getByRole("button").boundingBox();
      if (!brand || !theme || !logout) throw new Error("Missing signed-in controls");
      expect(Math.abs(brand.y - theme.y)).toBeLessThan(2);
      expect(logout.y).toBeGreaterThanOrEqual(theme.y + theme.height);
      expect(await header.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await page.setViewportSize(viewport);
    await expect(
      page.getByRole("link", { name: locale === "es" ? "Abrir mi espacio" : "Open my workspace" }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: locale === "es" ? "Abrir mi espacio" : "Open my workspace" })
      .click();
    await expect(page).toHaveURL(`/${locale}/onboarding`);
  });
