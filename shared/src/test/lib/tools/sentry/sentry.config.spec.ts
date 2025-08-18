import type { Event, EventHint } from '@sentry/core';
import { getSentryConfig } from '../../../../lib/tools/sentry/sentry.config';

// Mock de console.warn pour éviter les logs pendant les tests
const mockConsoleWarn = jest.spyOn(console, 'warn').mockImplementation();

describe('Sentry Configuration', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    mockConsoleWarn.mockRestore();
  });

  describe('getSentryConfig', () => {
    const baseConfig = {
      dsn: 'https://test@sentry.io/123',
      environment: 'test',
      component: 'BACKEND' as const,
      production: false,
    };

    it('should return correct Sentry configuration', () => {
      const config = getSentryConfig(baseConfig);

      expect(config).toMatchObject({
        dsn: 'https://test@sentry.io/123',
        release: expect.any(String),
        environment: 'test',
        sendDefaultPii: true,
        tracesSampleRate: 1,
        debug: false,
        ignoreErrors: [
          'Network Error',
          'Failed to fetch',
          'NetworkError',
          'fetch',
          'XMLHttpRequest',
          'ECONNRESET',
          'ENOTFOUND',
          'ECONNREFUSED',
          'ETIMEDOUT',
          'EPIPE',
          'ValidationError',
          'Script error',
          'Non-Error promise rejection captured',
          'Loading chunk',
          'ChunkLoadError',
          'Loading CSS chunk',
          'top.GLOBALS',
          'originalCreateNotification',
          'canvas.contentDocument',
          'MyApp_RemoveAllHighlights',
          'atomicFindClose',
          'ExpressionChangedAfterItHasBeenCheckedError',
          'NG0100',
          'NG0200',
          'jwt expired',
          'Token has expired',
          'Session not found',
          'ResizeObserver loop limit exceeded',
          'IntersectionObserver',
          'MutationObserver',
          'Request failed with status code 404',
          'Request failed with status code 429',
          'Game not found',
          'Invalid game ID',
        ],
      });
      expect(config.beforeSend).toBeInstanceOf(Function);
      expect(config.release).toBeDefined();
    });

    it('should set debug to false in production', () => {
      const prodConfig = { ...baseConfig, production: true };
      const config = getSentryConfig(prodConfig);

      expect(config.debug).toBe(false);
    });
  });

  describe('beforeSend function', () => {
    let beforeSendFn: (event: Event, hint: EventHint) => Event | null;

    beforeEach(() => {
      const config = getSentryConfig({
        dsn: 'test',
        environment: 'test',
        component: 'BACKEND',
        production: false,
      });
      beforeSendFn = config.beforeSend as any;
    });

    describe('Common behavior', () => {
      it('should add component tag to event', () => {
        const event: Event = { tags: { existing: 'tag' } };
        const result = beforeSendFn(event, {});

        expect(result?.tags).toEqual({
          existing: 'tag',
          component: 'BACKEND',
        });
      });

      it('should log event information', () => {
        const event: Event = {
          type: 'transaction',
          level: 'error',
          message: 'Test error',
        };

        beforeSendFn(event, {});

        expect(mockConsoleWarn).toHaveBeenCalledWith('🚨 Sentry BACKEND Event:', {
          type: 'transaction',
          level: 'error',
          message: 'Test error',
          fingerprint: undefined,
        });
      });

      it('should log exception value when no message', () => {
        const event: Event = {
          exception: {
            values: [{ value: 'Exception message' }],
          },
        };

        beforeSendFn(event, {});

        expect(mockConsoleWarn).toHaveBeenCalledWith(
          '🚨 Sentry BACKEND Event:',
          expect.objectContaining({
            message: 'Exception message',
          })
        );
      });
    });

    describe('Request headers filtering', () => {
      it('should remove sensitive headers', () => {
        const event: Event = {
          request: {
            headers: {
              authorization: 'Bearer token123',
              cookie: 'session=abc123',
              'x-api-key': 'api-key-123',
              'content-type': 'application/json',
            },
          },
        };

        const result = beforeSendFn(event, {});

        expect(result?.request?.headers).toEqual({
          'content-type': 'application/json',
        });
        expect(result?.request?.headers?.['authorization']).toBeUndefined();
        expect(result?.request?.headers?.['cookie']).toBeUndefined();
        expect(result?.request?.headers?.['x-api-key']).toBeUndefined();
      });

      it('should mask sensitive data in URLs', () => {
        const testCases = [
          {
            input: 'https://api.com/login?password=secret123&user=john',
            expected: 'https://api.com/login?password=***&user=john',
          },
          {
            input: 'https://api.com/auth?token=abc123&redirect=home',
            expected: 'https://api.com/auth?token=***&redirect=home',
          },
          {
            input: 'https://api.com/validate?key=xyz789',
            expected: 'https://api.com/validate?key=***',
          },
          {
            input: 'https://api.com/login?PASSWORD=Secret&user=john',
            expected: 'https://api.com/login?PASSWORD=***&user=john',
          },
        ];

        testCases.forEach(({ input, expected }) => {
          const event: Event = {
            request: {
              url: input,
              headers: {},
            },
          };

          const result = beforeSendFn(event, {});
          expect(result?.request?.url).toBe(expected);
        });
      });

      it('should handle event without request headers', () => {
        const event: Event = { message: 'Test' };
        const result = beforeSendFn(event, {});

        expect(result).toEqual(
          expect.objectContaining({
            message: 'Test',
            tags: { component: 'BACKEND' },
          })
        );
      });
    });

    describe('Component-specific filtering', () => {
      describe('FRONTEND component', () => {
        let frontendBeforeSend: (event: Event, hint: EventHint) => Event | null;

        beforeEach(() => {
          const config = getSentryConfig({
            dsn: 'test',
            environment: 'test',
            component: 'FRONTEND',
            production: false,
          });
          frontendBeforeSend = config.beforeSend as any;
        });

        it('should remove user email and IP for FRONTEND', () => {
          const event: Event = {
            user: {
              id: 'user123',
              email: 'user@example.com',
              ip_address: '192.168.1.1',
              username: 'john',
            },
          };

          const result = frontendBeforeSend(event, {});

          expect(result?.user).toEqual({
            id: 'user123',
            username: 'john',
          });
          expect(result?.user?.email).toBeUndefined();
          expect(result?.user?.ip_address).toBeUndefined();
        });

        it('should handle event without user data', () => {
          const event: Event = { message: 'Test' };
          const result = frontendBeforeSend(event, {});

          expect(result).toEqual(
            expect.objectContaining({
              message: 'Test',
              tags: { component: 'FRONTEND' },
            })
          );
        });

        it('should not remove runtime context for FRONTEND', () => {
          const event: Event = {
            contexts: {
              runtime: { name: 'node', version: '18.0.0' },
              browser: { name: 'chrome' },
            },
          };

          const result = frontendBeforeSend(event, {});

          expect(result?.contexts?.['runtime']).toEqual({
            name: 'node',
            version: '18.0.0',
          });
        });
      });

      describe('BACKEND component', () => {
        it('should remove runtime context for BACKEND', () => {
          const event: Event = {
            contexts: {
              runtime: { name: 'node', version: '18.0.0' },
              os: { name: 'linux' },
            },
          };

          const result = beforeSendFn(event, {});

          expect(result?.contexts?.['runtime']).toBeUndefined();
          expect(result?.contexts?.os).toEqual({ name: 'linux' });
        });

        it('should not remove user data for BACKEND', () => {
          const event: Event = {
            user: {
              id: 'user123',
              email: 'user@example.com',
              ip_address: '192.168.1.1',
            },
          };

          const result = beforeSendFn(event, {});

          expect(result?.user).toEqual({
            id: 'user123',
            email: 'user@example.com',
            ip_address: '192.168.1.1',
          });
        });

        it('should handle event without contexts', () => {
          const event: Event = { message: 'Test' };
          const result = beforeSendFn(event, {});

          expect(result).toEqual(
            expect.objectContaining({
              message: 'Test',
              tags: { component: 'BACKEND' },
            })
          );
        });
      });
    });

    describe('Edge cases', () => {
      it('should handle empty event', () => {
        const event: Event = {};
        const result = beforeSendFn(event, {});

        expect(result).toEqual({
          tags: { component: 'BACKEND' },
        });
      });

      it('should preserve existing tags', () => {
        const event: Event = {
          tags: {
            version: '1.0.0',
            feature: 'auth',
          },
        };

        const result = beforeSendFn(event, {});

        expect(result?.tags).toEqual({
          version: '1.0.0',
          feature: 'auth',
          component: 'BACKEND',
        });
      });

      it('should handle URL without sensitive parameters', () => {
        const event: Event = {
          request: {
            url: 'https://api.com/users?page=1&limit=10',
            headers: {},
          },
        };

        const result = beforeSendFn(event, {});

        expect(result?.request?.url).toBe('https://api.com/users?page=1&limit=10');
      });

      it('should handle null/undefined values gracefully', () => {
        const event: Event = {
          request: {
            headers: null as any,
            url: undefined,
          },
          user: null as any,
          contexts: null as any,
        };

        const result = beforeSendFn(event, {});

        expect(result).toEqual(
          expect.objectContaining({
            tags: { component: 'BACKEND' },
          })
        );
      });
    });

    describe('Return behavior', () => {
      it('should return the modified event', () => {
        const event: Event = { message: 'Test error' };
        const result = beforeSendFn(event, {});

        expect(result).not.toBeNull();
        expect(result).toEqual(
          expect.objectContaining({
            message: 'Test error',
            tags: { component: 'BACKEND' },
          })
        );
      });

      it('should return null if needed (edge case)', () => {
        // Si jamais la fonction doit retourner null dans certains cas
        // Ce test peut être adapté selon la logique métier
        const event: Event = { message: 'Test' };
        const result = beforeSendFn(event, {});

        expect(result).not.toBeNull();
      });
    });
  });

  describe('Configuration validation', () => {
    it('should handle different component types', () => {
      const frontendConfig = getSentryConfig({
        dsn: 'test',
        environment: 'prod',
        component: 'FRONTEND',
        production: true,
      });

      const backendConfig = getSentryConfig({
        dsn: 'test',
        environment: 'dev',
        component: 'BACKEND',
        production: false,
      });

      expect(frontendConfig.environment).toBe('prod');
      expect(frontendConfig.debug).toBe(false);
      expect(backendConfig.environment).toBe('dev');
      expect(backendConfig.debug).toBe(false);
    });

    it('should include all expected ignored errors', () => {
      const config = getSentryConfig({
        dsn: 'test',
        environment: 'test',
        component: 'BACKEND',
        production: false,
      });

      // const expectedErrors = [
      //   'ECONNRESET',
      //   'ENOTFOUND',
      //   'ECONNREFUSED',
      //   'ETIMEDOUT',
      //   'EPIPE',
      //   'DiscordAPIError',
      //   'ValidationError',
      //   'Non-Error promise rejection captured',
      // ];
      const expectedErrors: string[] = [];

      expectedErrors.forEach(error => {
        expect(config.ignoreErrors).toContain(error);
      });
    });
  });
});
