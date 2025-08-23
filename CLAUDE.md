# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture Overview

This is an Nx monorepo containing a gaming-focused web application called "Coopain" with three main projects:

- **apps/backend**: NestJS API server with hexagonal architecture (domain-driven design)
- **apps/frontend**: Angular application using PrimeNG component library
- **shared**: Common TypeScript interfaces and utilities used by both frontend and backend

### Backend Architecture (NestJS)

The backend follows hexagonal/clean architecture with these layers:

- **Domain**: Entities, interfaces, and business rules
- **Application**: Use cases and DTOs
- **Infrastructure**: Controllers, repositories, external services (IGDB API, Discord OAuth)

Core modules:

- **User**: Profile management, game library
- **Game**: IGDB integration for game data
- **Announcement**: Game session announcements
- **Auth**: Discord OAuth authentication with JWT tokens

Database: PostgreSQL with Prisma ORM, Redis for caching/sessions.

### Frontend Architecture (Angular)

Angular 20 with:

- **PrimeNG**: UI component library
- **Stores**: Handmade State management using services with RxJS
- **Internationalization**: ngx-translate (English/French)
- **Routing**: Feature-based routing structure

## Development Commands

### Running the applications

```bash
# Start both frontend and backend
pnpm dev:all

# Start individual applications
pnpm dev:frontend
pnpm dev:backend
```

### Database operations

```bash
# Generate Prisma client
pnpm db:generate

# Push schema changes (development)
pnpm db:push

# Run migrations (development) 
pnpm db:migrate

# Open Prisma Studio
pnpm db:studio

# Reset database (development)
pnpm db:reset

# Reset test database
pnpm db:test:reset
```

### Testing

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test:cov

# Run affected tests only
pnpm test:affected

# Backend tests
pnpm test:backend:unit
pnpm test:backend:integration
pnpm ti:backend  # Integration tests with DB setup

## Test only one file -> Adapt path for the file you want to test
nx run backend:test --test-file apps/backend/test/unit/module/announcement/application/use-cases/post-announcement.use-case.spec.ts

# Frontend tests
pnpm test:frontend

# E2E tests
pnpm test:e2e
```

### Build and deployment

```bash
# Build all projects
pnpm build

# Build individual projects
pnpm build:frontend
pnpm build:backend

# Production start
pnpm start:prod
```

### Code quality

```bash
# Lint all projects
pnpm lint

# Lint with auto-fix
pnpm lint:fix

# Lint affected files only
pnpm lint:affected

# Format code
pnpm format

# Check formatting
pnpm format:check
```

### Docker

```bash
# Development environment
pnpm docker:dev

# Test environment
pnpm docker:test

# Build backend image
pnpm docker:build
```

## Project Structure Notes

- Use `apps/` for applications, `shared/` for common code
- Backend follows domain-driven design with ports/adapters pattern
- Frontend uses feature-based modules with shared UI components
- Database schema is at `apps/backend/src/shared/infrastructure/database/postgresql/prisma/schema.prisma`
- Environment variables use `.env.development` and `.env.test` files with dotenvx

## Key Technologies

- **Backend**: NestJS, Prisma, PostgreSQL, Redis, Passport (Discord OAuth), JWT
- **Frontend**: Angular 20, PrimeNG, ngx-translate, RxJS
- **Build**: Nx monorepo, ESLint, Jest, Playwright
- **External**: IGDB API for game data, Discord OAuth for authentication
- **Monitoring**: Sentry integration for both frontend and backend

## Instructions

- Be KISS
- Be DRY
- Be SOLID
- Don't over-engineer
- Don't over-complicate
- Only use Angular 20 last best practises (signals, resource, model, etc.)
- For unit tests : only Jest, only logic, no UI, try 100% coverage if possible but not mandatory, edge cases that can lead to fix the code.
