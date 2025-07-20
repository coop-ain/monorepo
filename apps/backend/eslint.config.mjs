import baseConfig from '../../eslint.config.mjs';
import tsEslint from 'typescript-eslint';

export default [
  ...baseConfig,
  {
    files: ['apps/my-fullstack-app/**/*.ts'],
    extends: [...tsEslint.configs.recommended],
    rules: {
      '@typescript-eslint/interface-name-prefix': 'off',
      '@typescript-eslint/explicit-function-return-type': 'warn',
      '@typescript-eslint/explicit-module-boundary-types': 'warn',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', {argsIgnorePattern: '^_'}],
    },
  },
];
