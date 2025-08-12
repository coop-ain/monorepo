import { IPaginationResponse, PaginationUtils } from '@shared/src';

export class Utils {
  static buildPaginationResponseDto<T, U>(
    data: U[],
    total: number,
    offset: number,
    limit: number,
    mapFn: (item: U) => T
  ): IPaginationResponse<T> {
    const page = PaginationUtils.calculatePage(offset, limit);
    const totalPages = PaginationUtils.calculateTotalPages(total, limit);
    const hasMore = PaginationUtils.calculateHasMore(offset, limit, total);

    return {
      total,
      data: data.map(mapFn),
      page,
      limit,
      offset,
      totalPages,
      hasMore,
    };
  }
}
