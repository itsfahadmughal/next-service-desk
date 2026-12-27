import { test, expect } from "@playwright/test";
test("filter, select and update a ticket; refresh retains server state", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Ticket queue" }),
  ).toBeVisible();
  await page.getByLabel("Search tickets").fill("SD-1042");
  await expect(
    page.getByRole("button", { name: /Export returns an empty CSV/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Cannot reset account password/ }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: /Export returns an empty CSV/ })
    .click();
  await page.getByLabel("Status", { exact: true }).selectOption("In progress");
  await page.getByLabel("Internal note").fill("Reproduced CSV issue.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toContainText("Changes saved.");
  await expect(
    page.getByText("Reproduced CSV issue.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByLabel("Search tickets").fill("SD-1042");
  await page
    .getByRole("button", { name: /Export returns an empty CSV/ })
    .click();
  await expect(
    page.getByText("Reproduced CSV issue.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Search tickets").fill("not found");
  await expect(
    page.getByRole("heading", { name: "No matching tickets" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(
    page.getByRole("button", { name: /Cannot reset account password/ }),
  ).toBeVisible();
});
