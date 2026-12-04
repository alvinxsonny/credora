import { test, expect } from "@playwright/test";

test("D2 simulate offline 3 edits counter and D9 other-device presence", async ({
  browser,
}) => {
  test.setTimeout(60_000);
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  try {
    // 1. Browser A starts demo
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
    await expect(
      pageA.locator('[data-field-id="personal.fullName"]')
    ).toHaveValue("Aarav Mehta", { timeout: 10_000 });

    // D2: Turn on Simulate offline, edit 3 fields -> "3 changes waiting", turn off -> 0
    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    await pageA.locator('[data-field-id="personal.city"]').fill("Mysuru");
    await pageA.locator('[data-field-id="personal.phone"]').fill("9876543211");
    await pageA.getByRole("button", { name: /step 2/i }).click();
    await pageA.locator('[data-field-id="work.employer"]').fill("Credora Labs");
    await pageA.waitForTimeout(450);

    await expect(pageA.getByTestId("pending-count")).toContainText(
      "3 changes waiting"
    );

    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    await expect(pageA.getByTestId("pending-count")).toContainText(
      "0 changes waiting",
      { timeout: 10_000 }
    );

    // D9: Browser A goes offline; Browser B opens the app and sees A's device presence
    await pageA.getByRole("switch", { name: /simulate offline/i }).click();

    await pageB.goto("/sign-in", { waitUntil: "networkidle" });
    await pageB.locator("#email").fill(creds!.email);
    await pageB.locator("#password").fill(creds!.password);
    await Promise.all([
      pageB.waitForURL("**/dashboard"),
      pageB.getByRole("button", { name: /^sign in$/i }).click(),
    ]);

    await pageB.goto(appUrl);
    await expect(pageB.getByTestId("resume-card")).toBeVisible({
      timeout: 10_000,
    });
    await pageB.getByRole("button", { name: /devices/i }).click();
    await expect(pageB.getByText(/Active & recent devices/i)).toBeVisible();
  } finally {
    await pageA.goto("about:blank").catch(() => undefined);
    await pageB.goto("about:blank").catch(() => undefined);
  }
});
