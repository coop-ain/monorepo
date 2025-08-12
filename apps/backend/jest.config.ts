export default {
  displayName: 'backend',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
      },
    ],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage/apps/backend',
  coverageReporters: ['text', 'lcov', 'html', 'json-summary'],
  testMatch: ['<rootDir>/test/unit/**/*.spec.ts', '<rootDir>/src/**/*.spec.ts'],
  collectCoverage: true,
  collectCoverageFrom: [
    '<rootDir>/src/**/*.ts',
    '!<rootDir>/src/**/*.spec.ts',
    '!<rootDir>/src/**/*.test.ts',
    '!<rootDir>/src/**/index.ts',
    '!<rootDir>/src/**/main.ts',
    '!<rootDir>/src/**/*.d.ts',
    '!<rootDir>/src/**/generated/**',
    '!<rootDir>/src/**/config/**',
    '!<rootDir>/src/**/*.config.ts',
    '!<rootDir>/src/**/*.controller.ts',
    '!<rootDir>/src/**/ports/**',
    '!<rootDir>/src/**/*.module.ts',
    '!<rootDir>/src/**/*.init.ts',
    '!<rootDir>/src/**/postgres/**/*.ts',
    '!<rootDir>/src/**/*.decorator.ts',
    '!<rootDir>/src/**/*.exception.ts',
    '!<rootDir>/src/**/*.exceptions.ts',
    '!<rootDir>/src/**/*.e2e.ts',
    '!<rootDir>/src/**/auth/infrastructure/guards/*.guard.ts',
  ],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  // Retire les transformIgnorePatterns pour laisser Prisma en ESM
  transformIgnorePatterns: ['node_modules/(?!(@prisma/client))'],
};
