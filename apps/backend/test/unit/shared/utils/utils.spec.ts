import { Utils } from '../../../../src/shared/utils/utils';
import { PaginationUtils } from '../../../../../../shared/src';

jest.mock('../../../../../../shared/src', () => ({
  PaginationUtils: {
    calculatePage: jest.fn(),
    calculateTotalPages: jest.fn(),
    calculateHasMore: jest.fn(),
  },
}));

describe('Utils.buildPaginationResponseDto', () => {
  const mockPaginationUtils = PaginationUtils as jest.Mocked<typeof PaginationUtils>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should build pagination response with mapped data', () => {
    // Given
    const data = [{ id: 1, name: 'item' }];
    const mapFn = (item: any) => ({ ...item, name: item.name.toUpperCase() });

    mockPaginationUtils.calculatePage.mockReturnValue(2);
    mockPaginationUtils.calculateTotalPages.mockReturnValue(5);
    mockPaginationUtils.calculateHasMore.mockReturnValue(true);

    // When
    const result = Utils.buildPaginationResponseDto(data, 50, 20, 10, mapFn);

    // Then
    expect(result).toEqual({
      total: 50,
      data: [{ id: 1, name: 'ITEM' }],
      page: 2,
      limit: 10,
      offset: 20,
      totalPages: 5,
      hasMore: true,
    });

    expect(mockPaginationUtils.calculatePage).toHaveBeenCalledWith(20, 10);
    expect(mockPaginationUtils.calculateTotalPages).toHaveBeenCalledWith(50, 10);
    expect(mockPaginationUtils.calculateHasMore).toHaveBeenCalledWith(20, 10, 50);
  });

  it('should handle empty data', () => {
    // Given
    mockPaginationUtils.calculatePage.mockReturnValue(0);
    mockPaginationUtils.calculateTotalPages.mockReturnValue(0);
    mockPaginationUtils.calculateHasMore.mockReturnValue(false);

    // When
    const result = Utils.buildPaginationResponseDto([], 0, 0, 10, x => x);

    // Then
    expect(result.total).toBe(0);
    expect(result.data).toEqual([]);
    expect(result.hasMore).toBe(false);
  });
});
