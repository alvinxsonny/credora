import { test, expect } from "@playwright/test";

test("offline precache, reload, every step, reconnect sync, multi-tab, offline fallback, and sign-out protection", async ({
  context,
  page,
}) => {
  test.setTimeout(60_000);
  // 1. Start demo session and open /apply
  await page.goto("/");
  await page.getByRole("button", { name: /try the demo/i }).click();
  await page.waitForURL("**/dashboard");

  await page.getByRole("link", { name: /continue/i }).first().click();
  await page.waitForURL("**/apply?a=*");
  const appUrl = page.url();

  // Ensure initial bootstrap from server has completed into Dexie
  await expect(page.locator('[data-field-id="personal.fullName"]')).toHaveValue(
    "Aarav Mehta",
    { timeout: 10_000 }
  );

  // Wait for Serwist service worker to activate and precache the build
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  // 2. (a) Go offline and reload /apply
  await context.setOffline(true);
  await page.reload();

  await expect(page.getByText(/your work is saved on this device/i)).toBeVisible(
    { timeout: 10_000 }
  );
  await expect(page.locator('[data-field-id="personal.fullName"]')).toHaveValue(
    "Aarav Mehta"
  );

  // 3. (b) Visit EVERY step while offline (including Step 4 and Step 5 never opened before)
  await page.getByRole("button", { name: /next step/i }).click();
  await expect(
    page.getByRole("heading", { name: /Work & income/i })
  ).toBeVisible();

  await page.getByRole("button", { name: /next step/i }).click();
  await expect(
    page.getByRole("heading", { name: /Loan details & EMI/i })
  ).toBeVisible();

  await page.getByRole("button", { name: /next step/i }).click();
  await expect(
    page.getByRole("heading", { name: "Documents", exact: true })
  ).toBeVisible();

  await page.getByRole("button", { name: /next step/i }).click();
  await expect(
    page.getByRole("heading", { name: "Review & e-sign", exact: true })
  ).toBeVisible();

  // 4. (c) Edit offline, reload while still offline, then reconnect and sync
  await page.getByRole("button", { name: /step 1/i }).click();
  await page.locator('[data-field-id="personal.city"]').fill("Kochi");
  await page.waitForTimeout(450);

  await page.reload();
  await expect(page.locator('[data-field-id="personal.city"]')).toHaveValue(
    "Kochi",
    { timeout: 10_000 }
  );

  await context.setOffline(false);
  await expect(page.getByTestId("pending-count")).toContainText(
    "0 changes waiting",
    { timeout: 10_000 }
  );

  // 5. (d) Two tabs in the same browser share edits via BroadcastChannel
  const tab2 = await context.newPage();
  await tab2.goto(appUrl);
  await expect(tab2.locator('[data-field-id="personal.city"]')).toHaveValue(
    "Kochi",
    { timeout: 10_000 }
  );

  await page.locator('[data-field-id="personal.city"]').fill("Jaipur");
  await expect(tab2.locator('[data-field-id="personal.city"]')).toHaveValue(
    "Jaipur",
    { timeout: 5_000 }
  );
  await tab2.close();

  // 6. (e) Never-visited route while offline shows /~offline fallback
  await context.setOffline(true);
  await page.goto("/some-never-visited-route");
  await expect(
    page.getByRole("heading", { name: /You are offline/i })
  ).toBeVisible({ timeout: 10_000 });
  await context.setOffline(false);

  // 7. (f) Sign-out with pending changes shows protection dialog
  await page.goto(appUrl);
  await page.getByRole("switch", { name: /simulate offline/i }).click();
  await page.locator('[data-field-id="personal.city"]').fill("Surat");
  await page.waitForTimeout(450);

  await page.getByRole("link", { name: /dashboard/i }).first().click();
  await page.waitForURL("**/dashboard");
  await page.getByRole("button", { name: /sign out/i }).click();
  await expect(
    page.getByRole("heading", { name: /Unsynced local changes/i })
  ).toBeVisible();
  await page.getByRole("button", { name: /stay signed in/i }).click();
});
