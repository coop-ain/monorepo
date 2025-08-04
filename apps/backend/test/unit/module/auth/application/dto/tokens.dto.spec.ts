import { TokensDto } from '../../../../../../src/modules/auth/application/dtos/tokens.dto';

describe('TokensDto', () => {
  it('should create an instance with all properties', () => {
    const dto = new TokensDto();
    dto.userId = 'user-123';
    dto.accessToken = 'access-token';
    dto.refreshToken = 'refresh-token';

    expect(dto.userId).toBe('user-123');
    expect(dto.accessToken).toBe('access-token');
    expect(dto.refreshToken).toBe('refresh-token');
  });
});
