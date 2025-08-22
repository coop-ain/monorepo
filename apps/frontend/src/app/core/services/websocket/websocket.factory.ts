import { io, ManagerOptions, Socket, SocketOptions } from 'socket.io-client';
import { env } from '../../../../environments/environment';

export function createWebSocket(
  namespace: string,
  options: Partial<ManagerOptions & SocketOptions> = {}
): Socket {
  const defaultConfig: Partial<ManagerOptions & SocketOptions> = {
    transports: ['websocket', 'polling'],
    upgrade: true,
    rememberUpgrade: true,
    autoConnect: true,
    forceNew: false,
    withCredentials: true,
    path: '/socket.io/',
  };

  const finalConfig = { ...defaultConfig, ...options };

  return io(`${env.wsUrl}${namespace}`, finalConfig);
}
