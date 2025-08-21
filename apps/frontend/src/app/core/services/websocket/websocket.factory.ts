import { io, ManagerOptions, Socket, SocketOptions } from 'socket.io-client';
import { env } from '../../../../environments/environment';

export function createWebSocket(
  namespace: string,
  options: Partial<ManagerOptions & SocketOptions> = {}
): Socket {
  const defaultConfig: Partial<ManagerOptions & SocketOptions> = {
    withCredentials: true,
    transports: ['polling', 'websocket'],
    autoConnect: false,
  };

  const finalConfig = { ...defaultConfig, ...options };

  return io(`${env.wsUrl}${namespace}`, finalConfig);
}
