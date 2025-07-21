import { Inject, Injectable } from '@nestjs/common';
import { ITestRepository, TEST_REPOSITORY } from '../../domain/ports/test.repository.interface';
import { CodeResponseDto, CreateCodeDto } from '../../interfaces/controllers/test.controller';

@Injectable()
export class TestUseCase {
  constructor(
    @Inject(TEST_REPOSITORY)
    private readonly testRepository: ITestRepository
  ) {}

  /**
   * Crée un nouveau jeu avec un code unique
   * @returns Le code de jeu unique
   * @throws Error si impossible de générer un code unique après plusieurs tentatives
   * @param code
   */
  async execute(code: CreateCodeDto): Promise<CodeResponseDto> {
    await this.testRepository.setCode(code.code);
    return code;
  }
}
