# CHANGELOG

Toutes les modifications notables de ce projet seront documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère au [Versioning Sémantique](https://semver.org/lang/fr/).

## [Non publié]

### À venir

- Service Worker PWA pour fonctionnalités notifications push
- Profils utilisateurs enrichis
- Intégration bot Discord pour création de channels vocaux automatique
- Tests E2E intégrés dans la CI
- Websocket pour annonces

## [0.13.0] - 2024-08-22 - WEBSOCKET & COMPTEUR ONLINE USERS

### Ajouté

- **WebSocket** : Infrastructure WebSocket complète avec Gateway d'authentification
- **Compteurs** : Joueurs/visiteurs connectés en temps réel
- **Sélecteur** : Interface pour basculer entre français et anglais

### Technique

- **Gateway** : WebSocket Gateway NestJS avec Socket.io

## [0.12.4] - 2024-12-XX

### Corrigé

- **Discord** : Remplacement du lien Discord serveur par un lien permanent (issue #52)

## [0.12.3] - 2024-12-XX

### Ajouté

- **Synchronisation** : Script d'import IGDB pour synchronisation base de données

### Modifié

- **DevOps** : Migration notifications CI/CD de Discord vers Slack

## [0.12.2] - 2024-12-XX

### Corrigé

- **Critique** : Bug d'actions pendant le refresh token (issue #46)
- **Session** : Problème rafraîchissement session UI library (issue #46)

## [0.12.1] - 2024-12-XX

### Corrigé

- **I18N** : Traductions manquantes FR/EN pour édition d'annonce (issue #44)

## [0.12.0] - 2024-12-XX - PUBLICATION D'ANNONCES

### Ajouté

- **Annonces** : Publication d'annonces de recherche de coéquipiers
- **Filtres** : Filtrage par date et tags des annonces
- **Gestion** : Rejoindre/Quitter/Éditer/Annuler une annonce
- **Tri** : Tri automatique par date de session (plus proches en premier, clic pour inverser)

### Corrigé

- **Jeux** : Affichage score réel au lieu du score pondéré (issue #37)

## [0.11.0] - 2024-11-XX - BIBLIOTHÈQUE PERSONNELLE

### Ajouté

- **Bibliothèque** : Gestion de bibliothèque de jeux personnelle (ajout/suppression)
- **Détails** : Pages de détail enrichies pour chaque jeu

## [0.10.0] - 2024-10-XX - AUTHENTIFICATION COMPLÈTE

### Ajouté

- **UI/UX** : Interface logout & auto-login
- **Sécurité** : Déconnexion sécurisée côté client
- **Session** : Fonctionnalité "Rester connecté" avec refresh token
- **Global** : État utilisateur connecté global dans l'application
- **Redis** : Renouvellement et invalidation refresh token
- **Accessibilité** : Amélioration navigation au clavier

### Corrigé

- **Production** : Correction cookies production (ajout domaine)

## [0.9.0] - 2024-09-XX - INTERFACE JEUX & I18N

### Ajouté

- **Recherche** : Interface de recherche de jeux avec API IGDB
- **Navigation** : Pagination en défilement infini
- **I18N** : Internationalisation complète (français/anglais)

## [0.8.0] - 2024-08-XX - MONITORING

### Ajouté

- **Surveillance** : Monitoring Sentry pour erreurs frontend/backend
- **Performance** : Surveillance des performances application

## [0.7.0] - 2024-07-XX - DEVOPS

### Ajouté

- **Docker** : Dockerfile de production pour déploiement automatisé
- **CI/CD** : Intégration continue GitHub Actions
- **Hébergement** : Déploiement automatique vers Clever Cloud

## [0.6.0] - 2024-06-XX - AUTHENTIFICATION

### Ajouté

- **OAuth** : Authentification Discord OAuth sécurisée
- **JWT** : Tokens JWT sécurisés avec gestion refresh token
- **Redis** : Gestion refresh token dans Redis
- **Compte** : Création automatique compte avec informations Discord

### Corrigé

- **CORS** : Configuration CORS pour communication frontend/backend

## [0.5.0] - 2024-05-XX - RECHERCHE BACKEND

### Ajouté

- **API** : Recherche de jeux via API externe IGDB
- **Base** : Enregistrement données enrichies en base
- **Cache** : Cache recherches dans Redis pour performances
- **Fallback** : Système fallback IGDB pour données insuffisantes

## [0.4.0] - 2024-04-XX - SERVICE EXTERNE

### Ajouté

- **IGDB** : Configuration service externe IGDB
- **Optimisation** : Customisation requêtes pour optimisation données

## [0.3.0] - 2024-03-XX - BASE DE DONNÉES

### Ajouté

- **ORM** : Prisma ORM avec PostgreSQL
- **Cache** : Redis pour cache haute performance
- **Schema** : Modélisation base de données relationnelle

## [0.2.0] - 2024-02-XX - ARCHITECTURE

### Ajouté

- **Backend** : NestJS avec architecture modulaire Clean Architecture
- **Frontend** : Angular 20 avec Signals et Resource
- **Structure** : Monorepo avec NX pour cohérence

## [0.1.0] - 2024-01-XX - INITIALISATION

### Ajouté

- **Projet** : Initialisation du projet TeamFinder
- **Objectif** : Application de recherche de coéquipiers pour jeux multijoueurs
- **Stack** : Définition stack technique initiale

---

## Notes de développement

### Convention de branches & workflow GitFlow

- `feature/123-ajout-notifications` - Nouvelle fonctionnalité + n° issue GitHub
- `fix/456-correction-auth-discord` - Correction bug + n° issue GitHub
- `hotfix/789-securite-critique` - Correction urgente production

### Gestion des versions

- **PATCH** (0.12.3 → 0.12.4) : corrections bugs
- **MINOR** (0.12.4 → 0.13.0) : nouvelles fonctionnalités compatibles
- **MAJOR** (0.12.4 → 1.0.0) : breaking changes (prévu après v1.0.0)

### Stack technique

- **Backend** : NestJS + TypeScript + Clean Architecture
- **Frontend** : Angular 20 + Signals + PWA
- **Base de données** : PostgreSQL + Prisma ORM
- **Cache** : Redis
- **WebSocket** : Socket.io pour temps réel
- **Authentification** : Discord OAuth + JWT
- **Hébergement** : Clever Cloud (PaaS français RGPD-compliant)
- **Monitoring** : Sentry + Grafana
- **CI/CD** : GitHub Actions + Docker
