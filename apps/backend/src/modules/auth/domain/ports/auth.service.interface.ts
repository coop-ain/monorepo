import { TokensDto } from '../../application/dtos/tokens.dto';

export const AUTH_SERVICE = Symbol('AUTH_SERVICE');

export interface IAuthService {
  authenticateUser(userId: string, username: string, email: string): Promise<TokensDto>;

  renewAuthentication(sessionToken: string): Promise<TokensDto>;

  logout(refreshToken: string): Promise<void>;
}
