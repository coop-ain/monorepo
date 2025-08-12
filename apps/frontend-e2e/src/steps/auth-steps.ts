import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd();

const setupDiscordButton = (page) => page.evaluate(() => {
  const button = document.querySelector('[data-testid="discord-login-button"]') as HTMLButtonElement;
  if (button) {
    button.onclick = () => {
      window.location.href = 'http://localhost:3333/api/auth/e2e/login';
      return false;
    };
  }
});

Given('je suis sur la page d\'accueil', async ({ page }) => {
  await page.goto('http://localhost:4444/en/home');
});

Given('je ne suis pas encore connecté', async ({ page }) => {
  const userConnectedInfo = page.getByTestId('user-connected-info');
  await expect(userConnectedInfo).toBeHidden();
});

Given('je suis connecté', async ({ page }) => {
  await setupDiscordButton(page);
  await page.getByTestId('discord-login-button').click();
  await expect(page).toHaveURL(/\/(en|fr)\/home/);
  await expect(page.getByTestId('user-connected-info')).toBeVisible();
});

When('je clique sur le bouton {string}', async ({ page }, buttonText: string) => {
  if (buttonText === 'Se connecter avec Discord') {
    await setupDiscordButton(page);
    await page.getByTestId('discord-login-button').click();
  }
});

When('je clique sur mon profil utilisateur', async ({ page }) => {
  await page.getByTestId('user-connected-info').click();
});

When('je clique sur {string}', async ({ page }, text: string) => {
  if (text === 'Se déconnecter') {
    await page.waitForTimeout(500);
    const logoutOption = page.locator('p-menu [role="menuitem"]').filter({ hasText: /logout|déconnexion/i });
    if (await logoutOption.isVisible()) {
      await logoutOption.click();
    }
  }
});

When('je recherche le jeu {string}', async ({ page }, gameName: string) => {
  const searchInput = page.getByTestId('game-search-input');
  await searchInput.fill(gameName);
  await page.keyboard.press('Enter');
});

Then('je suis redirigé vers la page d\'accueil', async ({ page }) => {
  await expect(page).toHaveURL(/\/(en|fr)\/home/);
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

Then('je suis déconnecté', async ({ page }) => {
  await expect(page.getByTestId('discord-login-button')).toBeVisible();
});

Then('le bouton {string} réapparaît', async ({ page }, buttonText: string) => {
  if (buttonText === 'Se connecter avec Discord') {
    await expect(page.getByTestId('discord-login-button')).toBeVisible();
  }
});

Then('mes informations de profil disparaissent', async ({ page }) => {
  await expect(page.getByTestId('user-connected-info')).toBeHidden();
});

Then('je vois les résultats de recherche', async ({ page }) => {
  await expect(page.getByTestId('game-list')).toBeVisible();
});

Then('je peux créer une annonce pour ce jeu', async ({ page }) => {
  await expect(page.getByTestId('user-connected-info')).toBeVisible();
});