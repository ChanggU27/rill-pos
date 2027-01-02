import { type Page, expect } from "@playwright/test";

export async function loginAsAdmin(page: Page) {
  await page.goto("/login");

  // If already logged in (active cookie), skip
  if (page.url().includes("/dashboard")) return;

  const username = process.env.E2E_USERNAME;
  const password = process.env.E2E_PASSWORD;
  if (!username || !password) {
    throw new Error("E2E_USERNAME and E2E_PASSWORD must be set.");
  }

  await page.getByLabel(/username/i).fill(username);
  await page.getByLabel(/^password$/i).fill(password);

  await page.getByRole("button", { name: /sign in/i }).click();

  // Wait until navigated to the dashboard
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
}
