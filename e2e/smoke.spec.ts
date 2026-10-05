import { test, expect } from "@playwright/test";
test.describe("Water Station Smoke Test", () => {
  test("loads the login page and checks branding", async ({ page }) => {
    // 1. Visit the app
    await page.goto("/login");
    // 2. Check that the brand name "RILL" is visible
    await expect(page.getByText("RILL")).toBeVisible();
    // 3. Verify the Sign In button exists and is clickable
    const signInBtn = page.getByRole("button", { name: /sign in/i });
    await expect(signInBtn).toBeVisible();
  });
});
