import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

interface UseFormItemOptions<T> {
  fetcher: (id: number) => Promise<T>;
  onLoad: (item: T) => void | Promise<void>;
  fallbackRoute: string;
}

interface UseFormItemReturn {
  id: number | undefined;
  isEditing: boolean;
  loadingItem: boolean;
}

export function useFormItem<T>({
  fetcher,
  onLoad,
  fallbackRoute,
}: UseFormItemOptions<T>): UseFormItemReturn {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [loadingItem, setLoadingItem] = useState(isEditing);

  useEffect(() => {
    if (!id || Number(id) <= 0) return;
    setLoadingItem(true);
    fetcher(Number(id))
      .then((item) => Promise.resolve(onLoad(item)))
      .catch(() => {
        toast.error("Não foi possível carregar o registro.");
        navigate(fallbackRoute);
      })
      .finally(() => setLoadingItem(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return { id: id ? Number(id) : undefined, isEditing, loadingItem };
}
