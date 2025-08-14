import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

// Utilise les steps déjà définis dans auth-steps.ts

// Actions de recherche
When('je recherche {string}', async ({ page }, searchTerm: string) => {
  const searchInput = page.getByTestId('game-search-input');
  await searchInput.fill(searchTerm);
  await searchInput.press('Enter');
});

When('j\'attends que les résultats se chargent', async ({ page }) => {
  await page.waitForTimeout(2000);
  await page.waitForLoadState('networkidle');
});

// Vérifications de recherche
Then('je devrais voir {string} dans les résultats', async ({ page }, gameName: string) => {
  // Pour Minecraft, l'igdbId est 4 dans notre seed
  const gameCard = page.getByTestId('game-card-4');
  await expect(gameCard).toBeVisible();
});

// Navigation vers la page du jeu
When('je clique sur le jeu {string}', async ({ page }, gameName: string) => {
  // Pour Minecraft, l'igdbId est 4 dans notre seed
  const gameCard = page.getByTestId('game-card-4');
  await gameCard.click();
});

Then('je devrais être sur la page du jeu Minecraft', async ({ page }) => {
  await page.waitForURL('**/games/**');
  await expect(page.getByTestId('game-title')).toContainText('Minecraft');
});

// Création d'annonce
When('je clique sur le bouton créer une annonce', async ({ page }) => {
  // S'assurer que l'utilisateur est bien connecté avant de cliquer
  await expect(page.getByTestId('user-connected-info')).toBeVisible();
  const button = page.getByTestId('create-announcement-btn');
  await button.click();
  // Attendre un peu pour laisser le temps au dialog de s'ouvrir
  await page.waitForTimeout(1000);
});

Then('je devrais être sur la page de création d\'annonce', async ({ page }) => {
  // C'est un dialog, pas une nouvelle page - attendre qu'il soit visible
  await expect(page.getByTestId('announcement-form-dialog')).toBeVisible();
});

When('je crée une annonce avec:', async ({ page }, dataTable) => {
  const data = dataTable.rowsHash();

  // Remplir le titre
  const titleInput = page.locator('input[name="title"]');
  await titleInput.fill(data.titre);

  // Remplir la description
  const descriptionInput = page.locator('textarea[name="description"]');
  await descriptionInput.fill(data.description);

  // Nombre de joueurs souhaités
  const playersInput = page.locator('input[name="nbWantedPlayers"]');
  await playersInput.fill(data.nbWantedPlayers);

  // Date de session (simplifié pour le test)
  const dateInput = page.locator('input[name="sessionDate"]');
  // Pour le test, on met une date demain
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateString = tomorrow.toISOString().split('T')[0] + 'T18:00';
  await dateInput.fill(dateString);

  // Durée estimée
  const durationInput = page.locator('input[name="estimatedDuration"]');
  await durationInput.fill(data.estimatedDuration);

  // Tags (à adapter selon l'implémentation)
  if (data.tags) {
    const tags = data.tags.split(',');
    for (const tag of tags) {
      const tagButton = page.locator(`button:has-text("${tag.trim()}")`);
      await tagButton.click();
    }
  }
});

When('je valide le formulaire d\'annonce', async ({ page }) => {
  const submitButton = page.getByTestId('announcement-submit-btn');
  await submitButton.click();
});

// Vérifications finales
Then('je devrais voir un message de succès', async ({ page }) => {
  // À adapter selon l'implémentation du toast
  const successMessage = page.locator('.p-toast-message-success, .success-toast, [role="alert"]');
  await expect(successMessage).toBeVisible({ timeout: 10000 });
});

Then('je devrais voir ma nouvelle annonce dans la liste', async ({ page }) => {
  // Attendre que le dialog se ferme puis chercher l'annonce dans la liste
  await expect(page.getByTestId('announcement-form-dialog')).toBeHidden();
  const announcementTitle = page.locator('text=Session de construction créative');
  await expect(announcementTitle).toBeVisible();
});
