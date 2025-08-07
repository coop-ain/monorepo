export class PaginationUtils {
  static calculateOffset(page: number, pageSize: number): number {
    if (page <= 0) throw new Error('Page must be greater than 0');
    if (pageSize <= 0) throw new Error('Page size must be greater than 0');
    return (page - 1) * pageSize;
  }

  static calculatePage(offset: number, limit: number): number {
    if (offset < 0) throw new Error('Offset cannot be negative');
    if (limit <= 0) throw new Error('Limit must be greater than 0');
    return Math.floor(offset / limit) + 1;
  }

  static calculateTotalPages(total: number, limit: number): number {
    if (total < 0) throw new Error('Total cannot be negative');
    if (limit <= 0) throw new Error('Limit must be greater than 0');
    return Math.ceil(total / limit);
  }

  static calculateHasMore(offset: number, limit: number, total: number): boolean {
    if (offset < 0) throw new Error('Offset cannot be negative');
    if (limit <= 0) throw new Error('Limit must be greater than 0');
    if (total < 0) throw new Error('Total cannot be negative');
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
