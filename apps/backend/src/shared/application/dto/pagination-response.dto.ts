import { ApiProperty } from '@nestjs/swagger';
import { IPaginationResponse } from '@shared/src/lib/interfaces/pagination-response.interface';

export class PaginationResponseDto<T> implements IPaginationResponse<T> {
  @ApiProperty({ description: "Nombre total d'éléments" })
  total: number;

  @ApiProperty({ description: 'Données de la page courante' })
  data: T[];

  @ApiProperty({ description: 'Numéro de page courante' })
  page: number;

  @ApiProperty({ description: "Nombre d'éléments par page" })
  limit: number;

  @ApiProperty({ description: 'Décalage depuis le début' })
  offset: number;

  @ApiProperty({ description: 'Nombre total de pages' })
  totalPages: number;

  @ApiProperty({ description: 'Y a-t-il encore des pages suivantes' })
  hasMore: boolean;

  constructor() {
    this.total = 0;
    this.data = [];
    this.page = 0;
    this.limit = 0;
    this.offset = 0;
    this.totalPages = 0;
    this.hasMore = false;
  }
}
