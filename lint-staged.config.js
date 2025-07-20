module.exports = {
  // TypeScript et JavaScript
  '*.{ts,js}': ['eslint --fix', 'prettier --write'],

  // Templates Angular
  '*.html': ['prettier --write'],

  // Styles
  '*.{scss,css}': ['prettier --write'],

  // Configuration et documentation
  '*.{json,md,yml,yaml}': ['prettier --write'],

  // Backend - Vérifications spécifiques NestJS
  'apps/backend/src/**/*.{ts,js}': ['eslint --fix', 'prettier --write'],

  // Frontend - Vérifications spécifiques Angular
  'apps/frontend/src/**/*.{ts,html,scss}': ['eslint --fix', 'prettier --write'],
};
