import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

interface UseFetchOptions<T> {
  onSuccess?: (data: T) => void;
  errorMessage?: string;
}

interface UseFetchReturn<T> {
  data: T | null;
  loading: boolean;
  reload: () => void;
}

export function useFetch<T>(
  fetcher: () => Promise<T>,
  options?: UseFetchOptions<T>,
): UseFetchReturn<T> {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<T | null>(null);

  const run = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetcher();
      setData(result);
      options?.onSuccess?.(result);
    } catch {
      toast.error(
        options?.errorMessage ?? "Ocorreu um erro ao carregar os dados.",
      );
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    run();
  }, [run]);

  return { data, loading, reload: run };
}
