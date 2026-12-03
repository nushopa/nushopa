import { expect, test } from "@playwright/test";

test("production landing page renders without runtime errors", async ({
  page,
}) => {
  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("requestfailed", (request) => {
    failedRequests.push(
      `${request.url()} (${request.failure()?.errorText || "request failed"})`,
    );
  });

  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  try {
    await expect(page.locator("#root")).not.toBeEmpty();
  } catch (error) {
    throw new Error(
      [
        "React did not mount into #root.",
        `Page errors: ${pageErrors.join(" | ") || "none"}`,
        `Console errors: ${consoleErrors.join(" | ") || "none"}`,
        `Failed requests: ${failedRequests.join(" | ") || "none"}`,
        error.message,
      ].join("\n"),
    );
  }
  expect(pageErrors).toEqual([]);
});
