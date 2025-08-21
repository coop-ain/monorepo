import { SocketWithUser } from '../guards/ws-optional-jwt-guard';
import { WsAuthService } from '../services/ws-auth.service';

export function WsAuth() {
  return function (
    target: unknown,
    propertyName: string,
    descriptor: PropertyDescriptor
  ): PropertyDescriptor {
    const originalMethod = descriptor.value;

    if (!originalMethod) {
      throw new Error(`Method ${propertyName} is not defined`);
    }

    descriptor.value = async function (client: SocketWithUser, ...args: unknown[]): Promise<void> {
      const wsAuthService = (this as Record<string, unknown>)['wsAuthService'] as WsAuthService;

      if (wsAuthService) {
        await wsAuthService.authenticateSocket(client);
      }

      const result = originalMethod.apply(this, [client, ...args]);
      if (result instanceof Promise) {
        await result;
      }
    };

    return descriptor;
  };
}
