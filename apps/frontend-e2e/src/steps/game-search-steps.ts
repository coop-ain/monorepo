import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

Given('I am on the home page', async ({ page }) => {
  await page.goto('http://localhost:4444/en/home');
});

When('I search for {string}', async ({ page }, searchTerm: string) => {
  const searchInput = page.getByTestId('game-search-input');
  await searchInput.fill(searchTerm);
  await page.keyboard.press('Enter');
});

When('I wait for search results to load', async ({ page }) => {
  await page.waitForTimeout(2000);
});

When('I clear the search field', async ({ page }) => {
  await page.getByTestId('game-search-input').clear();
});

Then('I should see game results', async ({ page }) => {
  await expect(page.getByTestId('game-list')).toBeVisible();
  await expect(page.getByTestId('game-card').first()).toBeVisible();
});

Then('the first game result should contain {string}', async ({ page }, expectedText: string) => {
  const firstGameCard = page.getByTestId('game-card').first();
  await expect(firstGameCard).toHaveAttribute('aria-label', new RegExp(expectedText, 'i'));
});

Then('I should see no game results', async ({ page }) => {
  await expect(page.getByTestId('game-card')).toHaveCount(0);
});
