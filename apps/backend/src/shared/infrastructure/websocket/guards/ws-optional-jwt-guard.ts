import { Socket } from 'socket.io';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtPayload } from '../../../../modules/auth/infrastructure/types/jwt-payload.type';
import { WsAuthService } from '../services/ws-auth.service';

export interface SocketWithUser extends Socket {
  user?: JwtPayload | null;
  isAuthenticated?: boolean;
}

@Injectable()
export class WsOptionalJwtGuard implements CanActivate {
  constructor(private readonly wsAuthService: WsAuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: SocketWithUser = context.switchToWs().getClient();
    await this.wsAuthService.authenticateSocket(client);
    return true;
  }
}
