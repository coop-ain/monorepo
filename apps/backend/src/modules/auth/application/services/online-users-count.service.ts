import { OnlineUserCount } from '../../domain/value-objects/online-user-count';
import { Server } from 'socket.io';

export class OnlineUsersCountService {
  async calculateCount(server: Server): Promise<OnlineUserCount> {
    const players = await server.in('authenticated_users').fetchSockets();
    const visitors = await server.in('anonymous_visitors').fetchSockets();

    return new OnlineUserCount(players.length, visitors.length);
  }
}
