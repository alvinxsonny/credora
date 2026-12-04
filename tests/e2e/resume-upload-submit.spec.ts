import { test, expect } from "@playwright/test";

test("D3 cross-device resume, D6 gating, D7 chunked upload, and D8 offline-blocked then online submit", async ({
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

    // 2. D6: Make Step 2 incomplete, check Step 4 is locked, then complete Step 2 & Step 3
    await pageA.getByRole("button", { name: /step 2/i }).click();
    await pageA.locator('[data-field-id="work.monthlyIncome"]').fill("5000");
    await pageA.waitForTimeout(400);

    await pageA.getByRole("button", { name: /step 4/i }).click();
    await expect(pageA.getByText(/Documents locked/i)).toBeVisible();

    await pageA.getByRole("button", { name: /step 2/i }).click();
    await pageA.locator('[data-field-id="work.monthlyIncome"]').fill("95000");

    // Complete Step 3 and save a scenario, keep focus on loan.purpose
    await pageA.getByRole("button", { name: /step 3/i }).click();
    await pageA.locator('[data-field-id="loan.amount"]').fill("300000");
    await pageA.locator('[data-field-id="loan.tenure"]').fill("36");
    await pageA.getByRole("button", { name: /save scenario/i }).click();
    const purposeA = pageA.locator('[data-field-id="loan.purpose"]');
    await purposeA.click();
    await purposeA.fill("Home solar setup");

    // Wait for sync to push Step 3 + scenario + snapshot
    await pageA.waitForTimeout(450);
    await expect(pageA.getByTestId("pending-count")).toContainText(
      "0 changes waiting",
      { timeout: 10_000 }
    );
    await pageA.getByRole("button", { name: /sync now/i }).click();
    await pageA.waitForTimeout(500);

    // 3. D3: Browser B signs in and sees ResumeCard -> clicks Resume -> lands on Step 3 with focus
    await pageB.goto("/sign-in", { waitUntil: "networkidle" });
    await pageB.locator("#email").fill(creds!.email);
    await pageB.locator("#password").fill(creds!.password);
    await Promise.all([
      pageB.waitForURL("**/dashboard"),
      pageB.getByRole("button", { name: /^sign in$/i }).click(),
    ]);

    await pageB.goto(appUrl);
    const resumeCard = pageB.getByTestId("resume-card");
    await expect(resumeCard).toBeVisible({ timeout: 10_000 });
    await expect(resumeCard).toContainText(/Step 3 of 5/i);
    await resumeCard.getByRole("button", { name: /^resume$/i }).click();

    await expect(
      pageB.getByRole("heading", { name: /Loan details & EMI/i })
    ).toBeVisible();
    await expect(
      pageB.locator('[data-field-id="loan.purpose"]')
    ).toHaveValue("Home solar setup");

    // 4. D7: Upload both documents in chunks on Browser A
    await pageA.getByRole("button", { name: /step 4/i }).click();
    await expect(
      pageA.getByRole("heading", { name: "Documents", exact: true })
    ).toBeVisible();

    const sampleBuffer = Buffer.alloc(300 * 1024, 65); // 2 chunks (256 KB + 44 KB)
    await pageA.getByTestId("upload-input-idProof").setInputFiles({
      name: "id-proof.pdf",
      mimeType: "application/pdf",
      buffer: sampleBuffer,
    });
    await pageA.getByTestId("upload-input-incomeProof").setInputFiles({
      name: "income-proof.pdf",
      mimeType: "application/pdf",
      buffer: sampleBuffer,
    });

    await expect(pageA.getByTestId("upload-idProof")).toContainText(
      "Complete (100%)",
      { timeout: 15_000 }
    );
    await expect(pageA.getByTestId("upload-incomeProof")).toContainText(
      "Complete (100%)",
      { timeout: 15_000 }
    );

    // 5. D8: Step 5 submit disabled when offline, succeeds online
    await pageA.getByRole("button", { name: /step 5/i }).click();
    await pageA.getByTestId("sign-consent").click();
    await pageA
      .locator('[data-field-id="sign.typedName"]')
      .fill("Aarav Mehta");
    await pageA.waitForTimeout(450);

    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    await expect(
      pageA.getByText(/Connect to the internet to submit/i)
    ).toBeVisible();
    await expect(
      pageA.getByRole("button", { name: /submit application/i })
    ).toBeDisabled();

    await pageA.getByRole("switch", { name: /simulate offline/i }).click();
    const submitBtn = pageA.getByRole("button", { name: /submit application/i });
    await expect(submitBtn).toBeEnabled({ timeout: 10_000 });
    await submitBtn.click();

    const summary = pageA.getByTestId("submitted-summary");
    await expect(summary).toBeVisible({ timeout: 10_000 });
    await expect(summary).toContainText(/CR-2026-\d{5}/);
    await expect(summary).toContainText(/Pre-approved \(Demo\)/i);
  } finally {
    await pageA.goto("about:blank").catch(() => undefined);
    await pageB.goto("about:blank").catch(() => undefined);
  }
});
