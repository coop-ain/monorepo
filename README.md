<h1>
  <img src="apps/frontend/src/assets/icons/logo.png" width="32" height="32" style="vertical-align: middle; margin-right: 8px;">
  COOP'AIN
</h1>

> Parce que jouer seul, c'est bien... mais à plusieurs, c'est mieux !

## Le problème qu'on résout

Vous connaissez ça ? Vous avez envie de faire une partie de [jeu], mais personne
dans vos contacts n'est disponible...

## Notre solution

Coopain connecte les joueurs qui cherchent des partenaires de jeu...

### Fonctionnalités principales

- **Authentification Discord** : Connexion sécurisée via OAuth Discord
- **Catalogue de jeux** : Intégration IGDB avec plus de 23 000 jeux multijoueurs
- **Système d'annonces** : Publication et participation à des sessions de jeu
- **Bibliothèque personnelle** : Gestion de sa collection de jeux
- **Interface multilingue** : Support français et anglais
- **Design responsive** : Compatible mobile et desktop

## Architecture technique

### Stack technologique

**Backend (NestJS)**

- Framework : NestJS 11 avec modular clean architecture
- Base de données : PostgreSQL avec Prisma ORM
- Cache : Redis pour les sessions et recherches de jeux
- Authentification : Passport.js avec stratégies Discord et JWT
- API externe : Intégration IGDB pour les données de jeux
- Monitoring : Sentry pour le suivi des erreurs

**Frontend (Angular)**

- Framework : Angular 20 avec architecture moderne (signals, resource) découpée
  features
- Composants : PrimeNG pour l'interface utilisateur
- État : Gestion d'état personnalisée avec RxJS (stores)
- Internationalisation : ngx-translate
- Styles : SCSS avec Tailwind

### Architecture du projet

```
coopain/
├── apps/
│   ├── backend/          # API NestJS
│   ├── frontend/         # Application Angular
│   ├── backend-e2e/      # Tests e2e backend
│   └── frontend-e2e/     # Tests e2e frontend (Playwright + BDD)
├── shared/               # Types et utilitaires partagés
└── coverage/             # Rapports de couverture des tests
```

Le backend suit une approche domain-driven design (DDD) avec séparation claire
entre les couches domaine, application et infrastructure. Chaque module (User,
Game, Announcement, Auth) respecte cette architecture.

## Installation et lancement

### Prérequis

- Node.js 18+
- pnpm
- Docker et Docker Compose
- DSN Sentry (Facultatif)
- Compte développeur Discord (https://discord.com/developers/docs/topics/oauth2)
- Clé API IGDB (https://api-docs.igdb.com/#getting-started Rubrique "Account
  Creation")

### Configuration initiale

1. Cloner le repository

```bash
git clone https://github.com/coop-ain/monorepo.git
cd coopain
```

2. Installer les dépendances

```bash
pnpm install
```

3. Configurer les variables d'environnement

```bash
cp .env.example .env.development
# Éditez les champs vides du .env.development avec vos valeurs
# Sentry est facultatif il peut rester vide
# Dans le frontend la variable sentryDsn du fichier environment.ts est facultative mais doit être présente : sentryDsn: ''
```

4. Créer les containeurs Docker POSTGRES + REDIS

```bash
pnpm docker:dev
```

5. Initialiser la base de données

```bash
pnpm db:generate
pnpm db:push
```

### Démarrage

Il faut avoir Redis de démarré avant de lancer le backend.

```bash
# Lancement complet (frontend + backend)
pnpm dev:all

# Ou séparément
pnpm dev:frontend
pnpm dev:backend
```

L'application sera accessible sur :

- Frontend : http://localhost:4200
- Backend : http://localhost:3000/api
- Documentation API : http://localhost:3000/api

## Développement

### Scripts disponibles

```bash
# Tests
pnpm test                    # Tous les tests unitaires (frontend + backend + shared)
pnpm test:backend            # Tests backend
pnpm test:frontend           # Tests frontend
pnpm test:shared             # Tests shared
pnpm test:e2e:bdd            # Tests end-to-end -> Voir README.md dans apps/frontend-e2e !

# Code quality
pnpm lint                   # Linting
pnpm format                 # Formatting
pnpm test:cov              # Couverture de tests

# Base de données
pnpm db:studio             # Interface Prisma Studio
pnpm db:migrate            # Migrations
pnpm db:reset              # Reset base de données
```

### Tests

Le projet maintient une couverture de tests élevée avec :

- Tests unitaires Jest pour la logique métier
- Tests end-to-end avec Playwright en BDD (Cucumber) et Gherkin en français la
  description fonctionnelle

### Qualité du code

- ESLint et Prettier configurés pour maintenir la cohérence
- Architecture hexagonale pour la maintenabilité
- Principe SOLID respecté
- Approche DRY et KISS privilégiée

## Contribution

Le projet suit les conventions Git standard avec des commits conventionnels. Les
pull requests sont encouragées avec une description claire des changements
apportés.

### Bonnes pratiques

- Suivre l'architecture hexagonale existante
- Maintenir la couverture de tests
- Utiliser Angular 20+ best practices (signals, resources)
- Respecter les conventions de nommage établies

## Licence

MIT

---

_COOP'AIN - Coonecter les joueurs_
