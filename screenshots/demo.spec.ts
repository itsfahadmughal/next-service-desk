import { test, expect } from "@playwright/test";

for (const [name, viewport] of [
  ["desktop", { width: 1440, height: 1000 }],
  ["mobile", { width: 390, height: 844 }],
] as const) {
  test(`Capture ${name} screenshot of the compiled demo`, async ({
    page,
    request,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (
        response.status() >= 400 &&
        ["script", "stylesheet"].includes(response.request().resourceType())
      ) {
        errors.push(`${response.status()} for ${response.url()}`);
      }
    });
    const data = await request.get("/api/tickets");
    expect(data.ok()).toBe(true);
    expect((await data.json()).tickets).toHaveLength(8);

    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Ticket queue" })).toBeVisible();
    // Select a real synthetic seed ticket to show the interactive detail panel,
    // without modifying the server store.
    await page.getByRole("button", { name: /Export returns an empty CSV/ }).click();
    await expect(
      page.getByRole("heading", { name: "Export returns an empty CSV" }),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath(`demo-${name}.png`),
      fullPage: true,
      animations: "disabled",
    });
    expect(errors).toEqual([]);
  });
}
