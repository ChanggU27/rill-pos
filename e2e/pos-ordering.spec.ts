import { test, expect } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("POS Ordering Flow", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/dashboard");
  });

  test("calculates pricing, confirms order in modal, and shows floating toast", async ({
    page
  }) => {
    // 1. Verify Refill Pad is visible
    await expect(page.getByText("Refill Pad")).toBeVisible();

    // 2. Click + on Round Gallon refill (+2)
    const plusRound = page.getByRole("button", {
      name: "Increase Round Gallon"
    });
    await plusRound.click();
    await plusRound.click();

    // 3. Click + on Slim Gallon refill (+1)
    const plusSlim = page.getByRole("button", { name: "Increase Slim Gallon" });
    await plusSlim.click();

    // 4. Verify Total Price is calculated (3 refills × ₱35 = ₱105)
    await expect(page.getByText("₱105")).toBeVisible();

    // 5. Click Confirm Order to open modal
    const confirmOrderBtn = page.getByRole("button", { name: "Confirm Order" });
    await expect(confirmOrderBtn).toBeEnabled();
    await confirmOrderBtn.click();

    // 6. Assert Modal appears with review details
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Check the modal title specifically:
    await expect(
      dialog.getByRole("heading", { name: "Confirm Order" })
    ).toBeVisible();

    await expect(dialog.getByText("2×")).toBeVisible(); // 2x Round
    await expect(dialog.getByText("1×")).toBeVisible(); // 1x Slim
    await expect(dialog.getByText("₱105")).toBeVisible();

    // 7. Click final Confirm Order button inside the dialog
    const submitBtn = dialog.getByRole("button", { name: "Confirm Order" });
    await submitBtn.click();

    // 8. QA Assertion: Dialog closes upon submission
    await expect(dialog).not.toBeVisible({ timeout: 6000 });

    // 9. QA Assertion: Floating toast appears with success message
    const toast = page.getByText("Order Confirmed!");
    await expect(toast).toBeVisible({ timeout: 5000 });
  });
});
