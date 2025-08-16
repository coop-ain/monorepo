import { createBdd } from 'playwright-bdd';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

const { Given, When } = createBdd();

const setupDiscordButton = (page: Page) => page.evaluate(() => {
  const button = document.querySelector('[data-testid="discord-login-button"]') as HTMLButtonElement;
  if (button) {
    button.onclick = () => {
      window.location.href = 'http://localhost:3333/api/auth/e2e/login';
      return false;
    };
  }
});

export async function clickOnDiscordButton(page: Page) {
  await setupDiscordButton(page);
  await page.getByTestId('discord-login-button').click();
}

export async function login(page: Page) {
  await clickOnDiscordButton(page);
  await expect(page.getByTestId('user-connected-info')).toBeVisible();
}

Given('je suis sur la page d\'accueil', async ({ page }) => {
  await page.goto('http://localhost:4444/fr/home');
  await expect(page.locator('.footer-container')).toBeVisible();
});

Given('je suis connecté', async ({ page }) => {
  await page.goto('http://localhost:4444/fr/home');
  await login(page);
});

Given('je suis connecté avec mon compte Discord', async ({ page }) => {
  await page.goto('http://localhost:4444/fr/home');
  await login(page);
});

Given('je ne suis pas encore connecté', async ({ page }) => {
  await page.goto('http://localhost:4444/fr/home');
  const userConnectedInfo = page.getByTestId('user-connected-info');
  await expect(userConnectedInfo).toBeHidden();
});

When('j\'attends que les résultats se chargent', async ({ page }) => {
  await page.waitForTimeout(2000);
});
