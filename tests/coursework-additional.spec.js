// COMP1004 Coursework – Additional Test Suite
// Student-authored tests covering add vehicle, edge cases, and accessibility

const { test, expect } = require("@playwright/test");

const BASE = "http://127.0.0.1:5500";

// ── Add Vehicle – no owner ───────────────────────────────────

test.describe("Add vehicle form – no owner", () => {

  test("submitting with all required fields shows success", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.fill("#reg",     "REG-09999");
    await page.fill("#licence", "ZZ09 TST");
    await page.fill("#make",    "Toyota");
    await page.fill("#model",   "Yaris");
    await page.fill("#year",    "2023");
    // owner type stays "no owner" (default)
    await page.click("#submit-btn");
    await expect(page.locator("#form-status")).toHaveClass(/success/);
  });

  test("submitting with missing required field shows error", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.fill("#reg",  "REG-09998");
    // licence intentionally left blank
    await page.fill("#make",  "Ford");
    await page.fill("#model", "Focus");
    await page.fill("#year",  "2020");
    await page.click("#submit-btn");
    await expect(page.locator("#form-status")).toHaveClass(/error/);
  });

  test("form resets after successful submission", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.fill("#reg",     "REG-08000");
    await page.fill("#licence", "ZZ08 TST");
    await page.fill("#make",    "Honda");
    await page.fill("#model",   "Civic");
    await page.fill("#year",    "2021");
    await page.click("#submit-btn");
    await expect(page.locator("#form-status")).toHaveClass(/success/);
    await expect(page.locator("#reg")).toHaveValue("");
  });

});

// ── Add Vehicle – existing owner ─────────────────────────────

test.describe("Add vehicle form – existing owner", () => {

  test("selecting 'existing person' reveals owner search section", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await expect(page.locator("#owner-search-section")).toBeHidden();
    await page.check('input[name="owner-type"][value="existing"]');
    await expect(page.locator("#owner-search-section")).toBeVisible();
  });

  test("submitting with existing owner but no person selected shows error", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.fill("#reg",     "REG-07777");
    await page.fill("#licence", "ZZ07 TST");
    await page.fill("#make",    "BMW");
    await page.fill("#model",   "3 Series");
    await page.fill("#year",    "2022");
    await page.check('input[name="owner-type"][value="existing"]');
    await page.click("#submit-btn");
    await expect(page.locator("#form-status")).toHaveClass(/error/);
  });

  test("owner search returns results for known name", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.check('input[name="owner-type"][value="existing"]');
    await page.fill("#owner-search-input", "Smith");
    await page.click("#owner-search-btn");
    await expect(page.locator("#owner-results-list li[data-id]")).toHaveCountGreaterThan(0);
  });

  test("clicking an owner result marks it as selected", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.check('input[name="owner-type"][value="existing"]');
    await page.fill("#owner-search-input", "Smith");
    await page.click("#owner-search-btn");
    const firstResult = page.locator("#owner-results-list li[data-id]").first();
    await firstResult.click();
    await expect(page.locator("#selected-owner-display")).not.toBeEmpty();
    await expect(page.locator("#selected-owner-id")).not.toHaveValue("");
  });

});

// ── Add Vehicle – new owner ──────────────────────────────────

test.describe("Add vehicle form – new owner", () => {

  test("selecting 'new person' reveals new person fields", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await expect(page.locator("#new-person-section")).toBeHidden();
    await page.check('input[name="owner-type"][value="new"]');
    await expect(page.locator("#new-person-section")).toBeVisible();
  });

  test("submitting with new owner but missing name shows error", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.fill("#reg",     "REG-06666");
    await page.fill("#licence", "ZZ06 TST");
    await page.fill("#make",    "Audi");
    await page.fill("#model",   "A3");
    await page.fill("#year",    "2019");
    await page.check('input[name="owner-type"][value="new"]');
    // new-name intentionally left blank
    await page.click("#submit-btn");
    await expect(page.locator("#form-status")).toHaveClass(/error/);
  });

});

// ── Navigation and UI ────────────────────────────────────────

test.describe("Navigation", () => {

  test("nav bar is visible on all three pages", async ({ page }) => {
    for (const path of ["index.html", "vehicle.html", "add.html"]) {
      await page.goto(`${BASE}/${path}`);
      await expect(page.locator("nav")).toBeVisible();
      await expect(page.locator(".nav-brand")).toBeVisible();
    }
  });

  test("active nav link has aria-current on person search page", async ({ page }) => {
    await page.goto(`${BASE}/index.html`);
    await expect(page.locator('.nav-links a[aria-current="page"]')).toHaveText("People");
  });

  test("switching radio type hides previous section", async ({ page }) => {
    await page.goto(`${BASE}/add.html`);
    await page.check('input[name="owner-type"][value="existing"]');
    await expect(page.locator("#owner-search-section")).toBeVisible();
    await page.check('input[name="owner-type"][value="none"]');
    await expect(page.locator("#owner-search-section")).toBeHidden();
  });

});
