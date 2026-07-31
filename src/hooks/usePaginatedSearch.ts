import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import type {
  PagedResult,
  BaseSearchRequest,
} from "@interfaces/pagination.interface";

interface UsePaginatedSearchOptions {
  initialPage?: number;
  initialPageSize?: number;
  descending?: boolean;
  minSearchLength?: number;
}

interface UsePaginatedSearchReturn<T> {
  data: T[];
  loading: boolean;
  totalItems: number;
  page: number;
  pageSize: number;
  search: string;
  setSearch: (value: string) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  reload: () => void;
}

export function usePaginatedSearch<T>(
  fetcher: (params: BaseSearchRequest) => Promise<PagedResult<T>>,
  options?: UsePaginatedSearchOptions,
): UsePaginatedSearchReturn<T> {
  const {
    initialPage = 1,
    initialPageSize = 10,
    descending,
    minSearchLength = 3,
  } = options ?? {};

  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPageState] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [search, setSearchState] = useState("");

  const fetchData = useCallback(
    async (
      currentPage: number,
      currentPageSize: number,
      currentSearch: string,
    ) => {
      setLoading(true);
      try {
        const res = await fetcher({
          search: currentSearch || undefined,
          page: currentPage,
          pageSize: currentPageSize,
          descending,
        });
        setData(res.data);
        setTotalItems(res.totalItems);
      } catch (err) {
        const message = axios.isAxiosError(err)
          ? (err.response?.data?.message ?? 'Não foi possível carregar os dados.')
          : 'Não foi possível carregar os dados.';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [fetcher, descending],
  );

  useEffect(() => {
    if (search.length > 0 && search.length < minSearchLength) return;
    fetchData(page, pageSize, search);
  }, [fetchData, page, pageSize, search, minSearchLength]);

  function setSearch(value: string) {
    setSearchState(value);
    setPageState(1);
  }

  function setPage(value: number) {
    setPageState(value);
  }

  function setPageSize(value: number) {
    setPageSizeState(value);
    setPageState(1);
  }

  function reload() {
    fetchData(page, pageSize, search);
  }

  return {
    data,
    loading,
    totalItems,
    page,
    pageSize,
    search,
    setSearch,
    setPage,
    setPageSize,
    reload,
  };
}
