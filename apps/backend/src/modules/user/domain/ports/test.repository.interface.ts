//Token d'injection
export const TEST_REPOSITORY = Symbol('TEST_REPOSITORY');

export interface ITestRepository {
  setCode(code: string, exist?: boolean): Promise<boolean>;
  isCodeExisting(code: string): Promise<boolean>;
}
