# Tests E2E Frontend avec Playwright & BDD

Tests end-to-end pour l'application Coopain utilisant Playwright avec Gherkin (français et anglais).

## Structure

```
src/
├── features/           # Scénarios Gherkin (.feature)
└── steps/             # Implémentations des steps (.ts)
```

## Configuration

- **playwright.config.ts** : Configuration Playwright + playwright-bdd
- Support des langues : français et anglais

## Commandes

### Environnement Docker (recommandé)

```bash
# 1. Démarrer l'environnement de test complet
docker-compose -f docker-compose.test.yml --env-file .env.test up -d

# 2. Générer les tests depuis les .feature
cd apps/frontend-e2e
npx bddgen

# 3. Lancer les tests
npx playwright test                    # Tous navigateurs
npx playwright test --project=chromium # Chrome seulement  
npx playwright test --headed          # Mode visible
npx playwright test --ui              # Mode interactif

# 4. Arrêter l'environnement
docker-compose -f docker-compose.test.yml down
```

### Reconstruction des containers

Si vous modifiez le code backend ou frontend, vous devez reconstruire les containers :

```bash
# Reconstruire le backend après modification
docker-compose -f docker-compose.test.yml --env-file .env.test up backend-test -d --force-recreate --build

# Reconstruire le frontend après modification  
docker-compose -f docker-compose.test.yml --env-file .env.test up frontend-test -d --force-recreate --build

# Reconstruire les deux
docker-compose -f docker-compose.test.yml --env-file .env.test up backend-test frontend-test -d --force-recreate --build
```

### Développement

```bash
# Tests avec serveurs locaux
pnpm test:e2e
```

## Ports de test

- **Frontend** : http://localhost:4444
- **Backend** : http://localhost:3333
- **PostgreSQL** : localhost:5555
- **Redis** : localhost:6666

## Écriture de tests BDD

### 1. Feature en français

```gherkin
# language: fr
Fonctionnalité: Authentification utilisateur

  Scénario: Connexion réussie avec Discord
    Étant donné que je suis sur la page d'accueil
    Quand je clique sur le bouton "Se connecter avec Discord"
    Alors je vois mon nom d'utilisateur "Test User E2E"
```

### 2. Steps TypeScript

```typescript
import { createBdd } from 'playwright-bdd';

const { Given, When, Then } = createBdd();

Given('je suis sur la page d\'accueil', async ({ page }) => {
  await page.goto('http://localhost:4444/en/home');
});
```

### 3. Data-testids requis

```html

<button data-testid="discord-login-button">Se connecter</button>
<div data-testid="user-connected-info">Profil</div>
<span data-testid="user-global-name">{{username}}</span>
<input data-testid="game-search-input" />
<div data-testid="game-list"></div>
<div data-testid="game-card"></div>
```

## Workflow BDD

1. **Écrire** le scénario (.feature)
2. **Implémenter** les steps (.ts)
3. **Générer** : `npx bddgen`
4. **Lancer** : `npx playwright test`

Les tests générés apparaissent dans `.features-gen/` (ignoré par git).
