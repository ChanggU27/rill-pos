import { type Page, expect } from "@playwright/test";

export async function loginAsAdmin(page: Page) {
  await page.goto("/login");

  // If already logged in (active cookie), skip
  if (page.url().includes("/dashboard")) return;

  // Fill in your credentials (adjust username/password to your local account)
  await page.getByPlaceholder(/username/i).fill("admin@1");
  await page.getByPlaceholder(/••••/i).fill("admin@0123");

  await page.getByRole("button", { name: /sign in/i }).click();

  // Wait until navigated to the dashboard
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
}
