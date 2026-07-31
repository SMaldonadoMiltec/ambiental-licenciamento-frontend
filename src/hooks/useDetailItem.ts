import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

interface UseDetailItemReturn<T> {
  id: number;
  item: T | null;
  loading: boolean;
}

export function useDetailItem<T>(
  fetcher: (id: number) => Promise<T>,
  fallbackRoute: string,
): UseDetailItemReturn<T> {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || Number(id) <= 0) return;
    fetcher(Number(id))
      .then(setItem)
      .catch(() => {
        toast.error("Não foi possível carregar o registro.");
        navigate(fallbackRoute);
      })
      .finally(() => setLoading(false));
  }, [id, fetcher, navigate, fallbackRoute]);

  return { id: Number(id), item, loading };
}
