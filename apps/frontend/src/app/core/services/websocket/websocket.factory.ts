import { io, ManagerOptions, Socket, SocketOptions } from 'socket.io-client';
import { env } from '../../../../environments/environment';

export function createWebSocket(
  namespace: string,
  options: Partial<ManagerOptions & SocketOptions> = {}
): Socket {
  const defaultConfig: Partial<ManagerOptions & SocketOptions> = {
    transports: ['websocket', 'polling'],
    autoConnect: false,
    withCredentials: true,
  };

  const finalConfig = { ...defaultConfig, ...options };

  let namespacePath = '';
  if (namespace !== '') {
    namespacePath = namespace.startsWith('/') ? namespace : `/${namespace}`;
  }
  const finalUrl = `${env.wsUrl}${namespacePath}`;

  return io(finalUrl, finalConfig);
}
