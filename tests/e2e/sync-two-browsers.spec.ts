import { test, expect } from "@playwright/test";

test("two browser contexts merge different-field offline edits and resolve same-field conflicts", async ({
  browser,
}) => {
  test.setTimeout(60_000);
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  try {
    // 1. Browser A starts a demo session
    await pageA.goto("/");
    await pageA.getByRole("button", { name: /try the demo/i }).click();
    await pageA.waitForURL("**/dashboard");

    const creds = await pageA.evaluate(() => {
      const raw = window.sessionStorage.getItem("credora:demoCredentials");
      return raw ? (JSON.parse(raw) as { email: string; password: string }) : null;
    });
    expect(creds).not.toBeNull();

    await pageA.getByRole("link", { name: /continue/i }).first().click();
    await pageA.waitForURL("**/apply?a=*");
    const appUrl = pageA.url();

    // 2. Browser B signs in as the same demo user and opens the same application
    await pageB.goto("/sign-in", { waitUntil: "networkidle" });
    await pageB.locator("#email").fill(creds!.email);
    await pageB.locator("#password").fill(creds!.password);
    await Promise.all([
      pageB.waitForURL("**/dashboard"),
      pageB.getByRole("button", { name: /^sign in$/i }).click(),
    ]);
    await pageB.goto(appUrl);
    await expect(
      pageB.locator('[data-field-id="personal.city"]')
    ).toHaveValue("Bengaluru");

    // 3. (a) Different-field offline edits merge cleanly
    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    await pageB.getByRole("switch", { name: /simulate offline/i }).click();

    await pageA.locator('[data-field-id="personal.city"]').fill("Hyderabad");
    await expect(pageA.getByTestId("pending-count")).toContainText(
      "1 change waiting"
    );

    await pageB.getByRole("button", { name: /next step/i }).click();
    await pageB
      .locator('[data-field-id="work.employer"]')
      .fill("CloudScale Pvt Ltd");
    await expect(pageB.getByTestId("pending-count")).toContainText(
      "1 change waiting"
    );

    // Go back online on both
    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    await pageB.getByRole("switch", { name: /simulate offline/i }).click();

    await expect(pageA.getByTestId("pending-count")).toContainText(
      "0 changes waiting",
      { timeout: 10_000 }
    );
    await expect(pageB.getByTestId("pending-count")).toContainText(
      "0 changes waiting",
      { timeout: 10_000 }
    );

    // Verify B's edit arrived on A (Step 2) and A's edit arrived on B (Step 1)
    await pageA.getByRole("button", { name: /next step/i }).click();
    await expect(
      pageA.locator('[data-field-id="work.employer"]')
    ).toHaveValue("CloudScale Pvt Ltd", { timeout: 10_000 });

    await pageB.getByRole("button", { name: /previous/i }).click();
    await expect(pageB.locator('[data-field-id="personal.city"]')).toHaveValue(
      "Hyderabad",
      { timeout: 10_000 }
    );

    // 4. (b) Same-field offline edits produce ConflictCard and resolving converges both
    await pageA.getByRole("button", { name: /previous/i }).click();
    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    await pageB.getByRole("switch", { name: /simulate offline/i }).click();

    await pageA.locator('[data-field-id="personal.city"]').fill("Chennai");
    await pageB.locator('[data-field-id="personal.city"]').fill("Kolkata");
    await pageA.waitForTimeout(450);
    await pageB.waitForTimeout(450);

    // A syncs first -> Chennai wins
    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    await expect(pageA.getByTestId("pending-count")).toContainText(
      "0 changes waiting",
      { timeout: 10_000 }
    );

    // B syncs second -> conflict card appears
    await pageB.getByRole("switch", { name: /simulate offline/i }).click();
    const conflictCard = pageB.getByTestId("conflict-personal.city");
    await expect(conflictCard).toBeVisible({ timeout: 10_000 });
    await expect(conflictCard).toContainText("Kolkata");
    await expect(conflictCard).toContainText("Chennai");

    // B chooses "Keep yours" (Kolkata) and both converge
    await conflictCard.getByRole("button", { name: /keep yours/i }).click();
    await expect(conflictCard).toBeHidden({ timeout: 10_000 });

    await expect(pageA.locator('[data-field-id="personal.city"]')).toHaveValue(
      "Kolkata",
      { timeout: 10_000 }
    );
    await expect(pageB.locator('[data-field-id="personal.city"]')).toHaveValue(
      "Kolkata",
      { timeout: 10_000 }
    );
  } finally {
    await pageA.goto("about:blank").catch(() => undefined);
    await pageB.goto("about:blank").catch(() => undefined);
  }
});
