import { ConnectedUser, RequestWithUser } from './get-connected-user.decorator';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetOptionalUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): ConnectedUser | null => {
    const req = ctx.switchToHttp().getRequest<RequestWithUser>();

    if (!req.user) {
      return null;
    }

    return new ConnectedUser(req.user.sub);
  }
);
