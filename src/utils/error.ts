import axios from 'axios'

/**
 * Extrai a mensagem de erro de uma resposta da API.
 * O backend sempre retorna { message: string } no corpo do erro.
 * Usa `fallback` apenas quando nenhuma mensagem estiver disponível.
 */
export function getApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || fallback
  }
  if (err instanceof Error) return err.message || fallback
  return fallback
}
