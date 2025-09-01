import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { When, Then } = createBdd();

When('je recherche le jeu {string}', async ({ page }, searchTerm: string) => {
  const searchInput = page.getByTestId('game-search-input');
  await searchInput.fill(searchTerm);
  await searchInput.press('Enter');
});

Then('je devrais voir le jeu {string} dans les résultats', async ({ page }, gameName: string) => {
  // Pour Minecraft, l'igdbId est 4 dans notre seed
  const gameCard = page.getByTestId('game-card-4');
  await expect(gameCard).toBeVisible();
});

When('je clique sur le jeu {string}', async ({ page }, gameName: string) => {
  // Pour Minecraft, l'igdbId est 4 dans notre seed
  const gameCard = page.getByTestId('game-card-4');
  await gameCard.click();
});

Then('je devrais être sur la page du jeu {string}', async ({ page }, gameName: string) => {
  await page.waitForURL('**/games/**');
  await expect(page.getByTestId('game-title')).toContainText(gameName);
});

When('je clique sur le bouton créer une annonce', async ({ page }) => {
  const button = page.getByTestId('create-announcement-btn');
  await button.click();
});

Then('je devrais voir la modale de formulaire de création d\'une annonce', async ({ page }) => {
  await page.waitForFunction(() => {
    const element = document.querySelector('[data-testid="announcement-form-dialog"]');
    if (!element) return false;
    const style = window.getComputedStyle(element);
    return style.visibility === 'visible' && style.display !== 'none' && style.opacity !== '0';
  }, { timeout: 2000 });
});

When('je crée une annonce avec:', async ({ page }, dataTable) => {
  const data = dataTable.rowsHash();

  const titleInput = page.locator('#title');
  await titleInput.fill(data.titre);

  const descriptionInput = page.locator('#description');
  await descriptionInput.fill(data.description);

  const playersInput = page.locator('#nbWantedPlayers input');
  await playersInput.fill(data.nbWantedPlayers);

  const dateInput = page.locator('#sessionDate input');
  await dateInput.click();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDay = tomorrow.getDate().toString();
  const currentMonth = new Date().getMonth();
  const tomorrowMonth = tomorrow.getMonth();
  if (tomorrowMonth !== currentMonth) {
    await page.locator('.p-datepicker-next').click();
  }
  await page.locator('.p-datepicker-calendar td').getByText(tomorrowDay, { exact: true }).first().click();
  await page.locator('[data-testid="announcement-form-dialog"] .form-field label').first().click();

  const durationInput = page.locator('#estimatedDuration input');
  await durationInput.fill(data.estimatedDuration);

  if (data.tags) {
    const tags = data.tags.split(',');
    for (const tag of tags) {
      const tagText = tag.trim();
      const tagComponent = page.getByTestId('announcement-form-dialog').locator(`app-tag:has-text("${tagText}")`);
      await tagComponent.click();
    }
  }
});

When('je valide le formulaire d\'annonce', async ({ page }) => {
  const submitButton = page.getByTestId('announcement-submit-btn');
  await submitButton.click();
});

Then('je devrais voir ma nouvelle annonce dans la liste', async ({ page }) => {
  await expect(page.getByTestId('announcement-list')).toBeVisible();
  const announcementTitle = page.locator('.announcement-card .announcement-title').getByText('Session de construction créative');
  await expect(announcementTitle).toBeVisible({ timeout: 10000 });
});

When('je clique sur mon annonce', async ({ page }) => {
  const announcementCard = page.locator('.announcement-card').first();
  await expect(announcementCard).toBeVisible();
  await announcementCard.click();
});

Then('je devrais voir la modale de formulaire d\'édition d\'une annonce', async ({ page }) => {
    await page.waitForFunction(() => {
    const element = document.querySelector('[data-testid="announcement-detail-dialog"]');
    if (!element) return false;
    const style = window.getComputedStyle(element);
    return style.visibility === 'visible' && style.display !== 'none' && style.opacity !== '0';
  }, { timeout: 2000 });
});

When('je clique sur le bouton annuler l\'annonce', async ({ page }) => {
  const cancelButton = page.getByTestId('announcement-cancel-btn');
  await expect(cancelButton).toBeVisible();
  await cancelButton.click();
});

Then('je devrais voir un message de confirmation', async ({ page }) => {
  const confirmToast = page.locator('.p-toast-message').filter({ hasText: 'Are you sure ?' });
  await expect(confirmToast).toBeVisible({ timeout: 5000 });
});

When('je clique sur oui', async ({ page }) => {
  const confirmButton = page.getByTestId('confirm-yes-btn');
  await expect(confirmButton).toBeVisible();
  await confirmButton.click();
});

Then('je ne devrais plus voir mon annonce dans la liste', async ({ page }) => {
  const announcementTitle = page.locator('.announcement-card .announcement-title').getByText('Session de construction créative');
  await expect(announcementTitle).toBeHidden();
});
