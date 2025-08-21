import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuthGateway } from '../../infrastructure/websocket/auth.gateway';
import { OnlineUsersCountService } from '../services/online-users-count.service';
import { IOnlineUsersCount } from '@shared/src/lib/domain/modules/auth/online-users-count.interface';

@Injectable()
export class HandleUserConnectionUseCase {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly onlineUserCountService: OnlineUsersCountService,
    @Inject(forwardRef(() => AuthGateway))
    private readonly authGateway: AuthGateway
  ) {}

  async execute(): Promise<void> {
    const count = await this.onlineUserCountService.calculateCount(this.authGateway.server);

    const iCount: IOnlineUsersCount = {
      players: count.authenticatedUsers,
      visitors: count.anonymousVisitors,
      total: count.total,
    };

    this.eventEmitter.emit('auth.user.count.updated', iCount);
  }
}
