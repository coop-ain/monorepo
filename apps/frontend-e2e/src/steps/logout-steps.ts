import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { When, Then } = createBdd();

When('je clique sur mon profil utilisateur', async ({ page }) => {
  await page.getByTestId('user-connected-info').click();
});

When('je clique sur {string}', async ({ page }, text: string) => {
  if (text === 'Déconnexion') {
    await page.waitForTimeout(500);
    const logoutOption = page.locator('p-menu [role="menuitem"]').filter({ hasText: /logout|déconnexion/i });
    if (await logoutOption.isVisible()) {
      await logoutOption.click();
    }
  }
});

Then('le bouton de connexion Discord réapparaît', async ({ page }) => {
  await expect(page.getByTestId('discord-login-button')).toBeVisible();
});

Then('mes informations de profil disparaissent', async ({ page }) => {
  await expect(page.getByTestId('user-connected-info')).toBeHidden();
});

Then('je vois un message de validation de ma déconnexion', async ({ page }) => {
  const successToast = page.locator('.p-toast-message-success');
  await expect(successToast).toBeVisible({ timeout: 5000 });
});
