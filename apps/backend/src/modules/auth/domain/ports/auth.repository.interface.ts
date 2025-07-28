import { TokensDto } from '../../application/dtos/tokens.dto';

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export interface IAuthRepository {
  authenticateUser(userId: string, username: string, email: string): Promise<TokensDto>;

  renewAuthentication(sessionToken: string): Promise<TokensDto>;
}
