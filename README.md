# Coopain

Une plateforme dédiée aux joueurs qui cherchent à organiser des sessions de jeu
multijoueur. Développée avec des technologies modernes, cette application permet
de créer et rejoindre des annonces de jeu avec un système d'authentification
Discord intégré.

## Vue d'ensemble

Coopain facilite la création de sessions de jeu collaboratives en proposant un
système d'annonces où les joueurs peuvent publier leurs projets de parties et
inviter d'autres participants. L'application intègre la base de données IGDB
pour offrir un catalogue complet de jeux vidéo.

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

- Framework : NestJS avec modular clean architecture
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
- Styles : SCSS avec Tailwind CSS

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

Le backend suit une approche domain-driven design avec séparation claire entre
les couches domaine, application et infrastructure. Chaque module (User, Game,
Announcement, Auth) respecte cette architecture.

## Installation et lancement

### Prérequis

- Node.js 18+
- pnpm
- Docker et Docker Compose
- Compte développeur Discord
- Clé API IGDB

### Configuration initiale

1. Cloner le repository

```bash
git clone [repository-url]
cd coopain
```

2. Installer les dépendances

```bash
pnpm install
```

3. Configurer les variables d'environnement

```bash
cp .env.example .env.development
# Éditez le .env.development avec vos valeurs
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
- Backend : http://localhost:3000
- Documentation API : http://localhost:3000/api/docs

## Développement

### Scripts disponibles

```bash
# Tests
pnpm test                    # Tous les tests
pnpm test:backend           # Tests backend
pnpm test:frontend           # Tests frontend
pnpm test:e2e:bdd            # Tests end-to-end -> Voir README.md dans apps/frontend-e2e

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

_Coopain - Connecter les joueurs, organiser les parties_
