import { useCallback } from "react";
import { toast } from "react-toastify";
import axios from "axios";

export function useDeleteAction<T>(
  deleter: (item: T) => Promise<{ message: string }>,
  onSuccess: () => void,
) {
  return useCallback(
    async (item: T) => {
      try {
        const res = await deleter(item);
        toast.success(res.message);
        onSuccess();
      } catch (err) {
        const message = axios.isAxiosError(err)
          ? (err.response?.data?.message ??
            "Ocorreu um erro ao excluir. Tente novamente.")
          : "Ocorreu um erro ao excluir. Tente novamente.";
        toast.error(message);
      }
    },
    [deleter, onSuccess],
  );
}
