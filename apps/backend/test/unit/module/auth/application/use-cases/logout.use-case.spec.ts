import { LogoutUseCase } from '../../../../../../src/modules/auth/application/use-cases/logout.use-case';
import { IAuthService } from '../../../../../../src/modules/auth/domain/ports/auth.service.interface';

describe('LogoutUseCase', () => {
  let logoutUseCase: LogoutUseCase;
  let mockAuthService: Partial<IAuthService>;

  beforeEach(() => {
    mockAuthService = {
      logout: jest.fn(),
    };

    logoutUseCase = new LogoutUseCase(mockAuthService as IAuthService);
  });

  it('should call authService.logout with the provided refresh token', async () => {
    (mockAuthService.logout as jest.Mock).mockResolvedValue(undefined);

    const token = 'refresh-token-123';
    await logoutUseCase.execute(token);

    expect(mockAuthService.logout).toHaveBeenCalledTimes(1);
    expect(mockAuthService.logout).toHaveBeenCalledWith(token);
  });

  it('should propagate errors from authService.logout', async () => {
    const error = new Error('Logout failed');
    (mockAuthService.logout as jest.Mock).mockRejectedValue(error);

    await expect(logoutUseCase.execute('some-token')).rejects.toThrow(error);
  });

  it('should handle empty or invalid tokens gracefully (edge case)', async () => {
    (mockAuthService.logout as jest.Mock).mockResolvedValue(undefined);

    await expect(logoutUseCase.execute('')).resolves.toBeUndefined();
    expect(mockAuthService.logout).toHaveBeenCalledWith('');

    await expect(logoutUseCase.execute(null as any)).resolves.toBeUndefined();
    expect(mockAuthService.logout).toHaveBeenCalledWith(null);
  });
});
