import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { When, Then } = createBdd();

When('je recherche des jeux avec {string}', async ({ page }, searchTerm: string) => {
  const searchInput = page.getByTestId('game-search-input');
  await searchInput.fill(searchTerm);
  await page.keyboard.press('Enter');
});

When('je vide le champ de recherche', async ({ page }) => {
  await page.getByTestId('game-search-input').clear();
});

Then('je devrais voir des résultats de jeux', async ({ page }) => {
  await expect(page.getByTestId('game-list')).toBeVisible();
  await expect(page.locator('[data-testid^="game-card-"]').first()).toBeVisible();
});

Then('je devrais voir tous les jeux de la première page', async ({ page }) => {
  await expect(page.locator('[data-testid^="game-card-"]')).toHaveCount(5);
});

Then('le premier résultat devrait contenir {string}', async ({ page }, expectedText: string) => {
  const firstGameCard = page.locator('[data-testid^="game-card-"]').first();
  await expect(firstGameCard).toHaveAttribute('aria-label', new RegExp(expectedText, 'i'));
});

Then('je ne devrais voir aucun résultat', async ({ page }) => {
  await expect(page.locator('[data-testid^="game-card-"]')).toHaveCount(0);
});
