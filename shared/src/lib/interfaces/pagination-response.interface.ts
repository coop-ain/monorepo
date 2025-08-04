export interface IPaginationResponse<T> {
  total: number;
  data: T[];
  page: number;
  limit: number;
  offset: number;
  totalPages: number;
  hasMore: boolean;
}
