export interface PagedResult<T> {
  data: T[];
  totalItems: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BaseSearchRequest {
  search?: string;
  page?: number;
  pageSize?: number;
  descending?: boolean;
}
