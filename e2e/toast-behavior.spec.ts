import { test, expect } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Floating Toast Behavior", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/dashboard/inventory");
  });

  test("manually dismisses toast when clicking ✕", async ({ page }) => {
    // Trigger adjustment to produce toast
    await page
      .getByRole("button", { name: /adjust stock/i })
      .first()
      .click();
    const modal = page.getByRole("dialog");
    await modal
      .getByRole("button", { name: /\+5|\+12|\+1/i })
      .first()
      .click();
    await modal.getByRole("button", { name: "Save Stock" }).click();

    // Wait for toast to appear
    const toast = page.getByText(/Stock for.*updated/i);
    await expect(toast).toBeVisible();

    // Click ✕ dismiss button
    const dismissBtn = page.getByRole("button", {
      name: "Dismiss notification"
    });
    await dismissBtn.click();

    // QA Assertion: Toast is removed immediately
    await expect(toast).not.toBeVisible();
  });
});
