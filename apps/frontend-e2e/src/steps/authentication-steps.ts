import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { clickOnDiscordButton } from './common.steps';

const { When, Then } = createBdd();

When('je clique sur le bouton de connexion Discord', async ({ page }) => {
  await clickOnDiscordButton(page);
});

Then('je vois mon nom d\'utilisateur {string}', async ({ page }, userName: string) => {
  const userGlobalName = page.getByTestId('user-global-name');
  await expect(userGlobalName).toBeVisible();
  await expect(userGlobalName).toContainText(userName);
});

Then('le bouton de connexion a disparu', async ({ page }) => {
  await expect(page.getByTestId('discord-login-button')).toBeHidden();
});

Then('je vois les informations de mon profil', async ({ page }) => {
  await expect(page.getByTestId('user-connected-info')).toBeVisible();
});
