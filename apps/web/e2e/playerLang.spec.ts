import { en } from "@fluency-arcade/core/i18n/en";
import { ko } from "@fluency-arcade/core/i18n/ko";
import { coursesFor } from "@fluency-arcade/core/packs/index";
import { expect, type Page, test as base } from "@playwright/test";

import { PACK_COOKIE } from "../src/features/language/packCookie";
import { expectHydrated } from "./fixtures/hydration";
import { PLAYER_NAME, test as signedIn } from "./fixtures/signedIn";
import { t } from "./fixtures/text";

/** The language step's tile for English, the one course for Korean speakers. */
const englishTile = (page: Page) =>
  page.getByRole("radio", { name: /English/ });

/** The hub's ARCADE card, in the interface language given. */
const arcade = (page: Page, text: { nav: { arcade: string } }) =>
  page.getByRole("link", { name: new RegExp(text.nav.arcade) });

base.describe("a guest whose browser asks for Korean", () => {
  // The browser's languages, sent as Accept-Language.
  base.use({ locale: "ko-KR" });

  base(
    "sees the language step in Korean with only English, and the hub in Korean",
    async ({ page }) => {
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: ko.nav.languageHeading }),
      ).toBeVisible();
      await expect(page.getByRole("radio")).toHaveCount(1);
      await expectHydrated(englishTile(page));
      await expect(englishTile(page)).toBeChecked();
      await expect(page.locator("html")).toHaveAttribute("lang", "ko");

      await page.getByRole("button", { name: ko.nav.continue }).click();
      await expect(arcade(page, ko)).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("lang", "ko");

      // Pages outside a course stay English.
      await page.goto("/privacy");
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
    },
  );
});

base(
  "a guest whose browser asks for English sees the courses learned from English, and no Korean speakers' course",
  async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: en.nav.languageHeading }),
    ).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(coursesFor("en").length);
    await expect(englishTile(page)).toHaveCount(0);
  },
);

signedIn(
  "I SPEAK changes the player language: the language step offers its courses, and the course's interface stays after a reload",
  async ({ page, context, baseURL }) => {
    await page.goto("/");

    const chip = page.getByRole("button", {
      name: t("account.accountAria", { name: PLAYER_NAME }),
    });

    const dialog = page.getByRole("dialog", {
      name: en.account.playerLang.title,
    });
    const openPlayerLang = async () => {
      await chip.click();
      await page
        .getByRole("menu")
        .getByRole("menuitem", {
          name: t("account.menu.playerLangAria", { language: "English" }),
        })
        .click();
      await expect(dialog).toBeVisible();
    };

    await expectHydrated(chip);

    // The menu item that opened it is gone: closing hands focus to the chip,
    // the second time too, once the dialog's code is loaded.
    for (let i = 0; i < 2; i++) {
      await openPlayerLang();
      await dialog
        .getByRole("button", { name: en.account.playerLang.cancel })
        .press("Enter");
      await expect(dialog).toBeHidden();
      await expect(chip).toBeFocused();
    }

    await openPlayerLang();
    await dialog.getByRole("radio", { name: "한국어" }).click();
    await dialog
      .getByRole("button", { name: en.account.playerLang.save })
      .click();

    // The chosen Spanish course isn't for Korean speakers: the language step,
    // with the dialog closed and no failure shown, here or on the hub behind.
    await expect(page).toHaveURL("/language");
    await expect(dialog).toBeHidden();
    await expect(page.getByText(en.account.playerLang.failed)).toHaveCount(0);
    await page.getByRole("link", { name: ko.nav.backAria }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.goto("/language");
    await expect(
      page.getByRole("heading", { name: ko.nav.languageHeading }),
    ).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(1);
    await expectHydrated(englishTile(page));
    await englishTile(page).click();
    await page.getByRole("button", { name: ko.nav.continue }).click();
    await expect(arcade(page, ko)).toBeVisible();

    // WebKit drops a Secure cookie over http://localhost, where the tests run
    // (players are on https), so it gets the cookie the server sent.
    const kept = (await context.cookies()).some(
      (c) => c.name === PACK_COOKIE && c.value === "en-ko",
    );

    if (!kept) {
      await context.addCookies([
        { name: PACK_COOKIE, value: "en-ko", url: baseURL },
      ]);
    }

    await page.reload();
    await expect(arcade(page, ko)).toBeVisible();
  },
);
