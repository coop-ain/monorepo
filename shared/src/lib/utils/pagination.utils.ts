export class PaginationUtils {
  static calculateOffset(page: number, pageSize: number): number {
    if (page <= 0) page = 1;
    return (page - 1) * pageSize;
  }

  static calculatePage(offset: number, limit: number): number {
    return Math.floor(offset / limit) + 1;
  }

  static calculateTotalPages(total: number, limit: number): number {
    return Math.ceil(total / limit);
  }

  static calculateHasMore(offset: number, limit: number, total: number): boolean {
    return offset + limit < total;
  }

  static createPaginationMeta(offset: number, limit: number, total: number) {
    const page = PaginationUtils.calculatePage(offset, limit);
    const totalPages = PaginationUtils.calculateTotalPages(total, limit);
    const hasMore = PaginationUtils.calculateHasMore(offset, limit, total);

    return {
      total,
      page,
      limit,
      offset,
      totalPages,
      hasMore,
    };
  }
}
