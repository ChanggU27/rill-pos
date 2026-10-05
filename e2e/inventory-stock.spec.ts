import { test, expect } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Inventory Stock Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/dashboard/inventory");
  });

  test("adjusts stock count, saves, and displays floating toast confirmation", async ({
    page
  }) => {
    // 1. Verify we are on Inventory page
    await expect(page.getByText("Stock Inventory")).toBeVisible();

    // 2. Click 'Adjust Stock' on the first product card
    const firstAdjustBtn = page
      .getByRole("button", { name: /adjust stock/i })
      .first();
    await firstAdjustBtn.click();

    // 3. Modal opens
    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible();
    await expect(modal.getByText(/Update Inventory/i)).toBeVisible();

    // 4. Click quick increment button (+5 or +12)
    const plusBtn = modal
      .getByRole("button", { name: /\+5|\+12|\+1/i })
      .first();
    await plusBtn.click();

    // 5. Assert the projected stock summary shows incoming addition
    await expect(modal.getByText(/incoming/i)).toBeVisible();

    // 6. Click 'Save Stock'
    const saveBtn = modal.getByRole("button", { name: "Save Stock" });
    await expect(saveBtn).toBeEnabled();
    await saveBtn.click();

    // 7. QA Assertion: Modal closes
    await expect(modal).not.toBeVisible({ timeout: 6000 });

    // 8. QA Assertion: Floating toast appears with updated stock confirmation
    const toast = page.getByText(/Stock for.*updated/i);
    await expect(toast).toBeVisible({ timeout: 5000 });
  });
});
