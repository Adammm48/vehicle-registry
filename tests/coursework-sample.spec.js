// COMP1004 Coursework – Sample Test Suite
// Provided test cases (given by module as a baseline)

const { test, expect } = require("@playwright/test");

const BASE = "http://127.0.0.1:5500"; // Live Server default port

// ── Person Search ────────────────────────────────────────────

test.describe("Person search", () => {

  test("search with a known partial name returns results", async ({ page }) => {
    await page.goto(`${BASE}/index.html`);
    await page.fill("#person-input", "Smith");
    await page.click("#person-search-btn");
    await expect(page.locator("#person-tbody tr")).toHaveCountGreaterThan(0);
  });

  test("search with empty input shows validation error", async ({ page }) => {
    await page.goto(`${BASE}/index.html`);
    await page.click("#person-search-btn");
    await expect(page.locator("#person-status")).toHaveClass(/error/);
    await expect(page.locator("#person-status")).toBeVisible();
  });

  test("search with no matches shows info message", async ({ page }) => {
    await page.goto(`${BASE}/index.html`);
    await page.fill("#person-input", "ZZZNOMATCH999");
    await page.click("#person-search-btn");
    await expect(page.locator("#person-status")).toHaveClass(/info/);
  });

  test("results table columns are present", async ({ page }) => {
    await page.goto(`${BASE}/index.html`);
    for (const col of ["ID", "Name", "Date of Birth", "Address", "Vehicles"]) {
      await expect(page.locator(`#person-table th:has-text("${col}")`)).toBeVisible();
    }
  });

  test("pressing Enter in search input triggers search", async ({ page }) => {
    await page.goto(`${BASE}/index.html`);
    await page.fill("#person-input", "Jones");
    await page.press("#person-input", "Enter");
    const status = page.locator("#person-status");
    await expect(status).not.toHaveClass(/error/);
  });

});

// ── Vehicle Lookup ───────────────────────────────────────────

test.describe("Vehicle search by licence plate", () => {

  test("search by licence plate returns matching vehicle", async ({ page }) => {
    await page.goto(`${BASE}/vehicle.html`);
    await page.fill("#licence-input", "AB12 CDE");
    await page.click("#licence-search-btn");
    await expect(page.locator("#vehicle-tbody tr")).toHaveCountGreaterThan(0);
  });

  test("search by invalid licence plate shows no results", async ({ page }) => {
    await page.goto(`${BASE}/vehicle.html`);
    await page.fill("#licence-input", "ZZ99 ZZZ");
    await page.click("#licence-search-btn");
    await expect(page.locator("#vehicle-status")).toHaveClass(/info/);
  });

  test("results card is hidden before any search", async ({ page }) => {
    await page.goto(`${BASE}/vehicle.html`);
    await expect(page.locator("#vehicle-results-card")).toBeHidden();
  });

  test("results card appears after successful search", async ({ page }) => {
    await page.goto(`${BASE}/vehicle.html`);
    await page.fill("#licence-input", "AB12 CDE");
    await page.click("#licence-search-btn");
    await expect(page.locator("#vehicle-results-card")).toBeVisible();
  });

});

test.describe("Vehicle search by registration", () => {

  test("search by registration number returns matching vehicle", async ({ page }) => {
    await page.goto(`${BASE}/vehicle.html`);
    await page.fill("#reg-input", "REG-00142");
    await page.click("#reg-search-btn");
    await expect(page.locator("#vehicle-tbody tr")).toHaveCountGreaterThan(0);
  });

  test("vehicle results show owner column", async ({ page }) => {
    await page.goto(`${BASE}/vehicle.html`);
    await expect(page.locator(`#vehicle-table th:has-text("Owner")`)).toBeVisible();
  });

});
