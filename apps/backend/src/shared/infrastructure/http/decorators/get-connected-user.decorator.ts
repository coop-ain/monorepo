import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthException } from '../../../../modules/auth/domain/exceptions/auth.exceptions';

export interface RequestWithUser extends Request {
  user?: { sub: string };
}

export class ConnectedUser {
  id: string;

  constructor(id: string) {
    this.id = id;
  }
}

export const GetConnectedUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): ConnectedUser => {
    const req = ctx.switchToHttp().getRequest<RequestWithUser>();

    if (!req.user) {
      throw AuthException.invalidToken();
    }

    return new ConnectedUser(req.user.sub);
  }
);
