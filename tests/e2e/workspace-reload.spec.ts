import { test, expect } from "@playwright/test";

test("workspace persists steps 1 to 3, saved scenario, and focus across reload", async ({
  page,
}) => {
  // 1. Start demo session on landing page
  await page.goto("/");
  await page.getByRole("button", { name: /try the demo/i }).click();
  await page.waitForURL("**/dashboard");

  // 2. Open the seeded draft application
  const continueLink = page.getByRole("link", { name: /continue/i }).first();
  await expect(continueLink).toBeVisible();
  await continueLink.click();
  await page.waitForURL("**/apply?a=*");

  // 3. Verify Step 1 seeded values
  const fullNameInput = page.locator('[data-field-id="personal.fullName"]');
  await expect(fullNameInput).toHaveValue("Aarav Mehta");

  // Edit Step 1 city
  const cityInput = page.locator('[data-field-id="personal.city"]');
  await cityInput.fill("Pune");

  // 4. Move to Step 2 and verify seeded income, then update it
  await page.getByRole("button", { name: /next step/i }).click();
  const incomeInput = page.locator('[data-field-id="work.monthlyIncome"]');
  await expect(incomeInput).toHaveValue("95000");
  await incomeInput.fill("110000");

  // 5. Move to Step 3, fill purpose, save a scenario, and keep focus on loan.purpose
  await page.getByRole("button", { name: /next step/i }).click();
  const purposeInput = page.locator('[data-field-id="loan.purpose"]');
  await purposeInput.click();
  await purposeInput.fill("Home studio upgrade");

  await page.getByRole("button", { name: /save scenario/i }).click();
  await expect(page.getByText(/Compare tenures \(1 saved\)/i)).toBeVisible();

  // Re-focus loan.purpose and wait for 300ms debounced Dexie write
  await purposeInput.click();
  await page.waitForTimeout(500);

  // 6. Reload the page and verify Step 3, values, scenario, and focus are restored
  await page.reload();
  await expect(
    page.getByRole("heading", { name: /Loan details & EMI/i })
  ).toBeVisible();

  const reloadedPurpose = page.locator('[data-field-id="loan.purpose"]');
  await expect(reloadedPurpose).toHaveValue("Home studio upgrade");
  await expect(reloadedPurpose).toBeFocused();
  await expect(page.getByText(/Compare tenures \(1 saved\)/i)).toBeVisible();
});
