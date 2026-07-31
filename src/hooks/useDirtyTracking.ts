import { useState, useMemo, useCallback } from 'react'

/**
 * Hook genérico para detectar se houve alterações em um formulário.
 *
 * Uso:
 *   const snapshot = useMemo(() => ({ name, idade, ... }), [name, idade, ...])
 *   const { isDirty, resetSnapshot } = useDirtyTracking(snapshot)
 *
 * - `isDirty`: true se o estado atual difere do snapshot inicial (ou do último reset)
 * - `resetSnapshot`: chame após salvar com sucesso para marcar o estado atual como "limpo"
 *
 * @param current Objeto serializável representando o estado atual do formulário
 */
export function useDirtyTracking<T>(current: T): {
  isDirty: boolean
  resetSnapshot: () => void
} {
  const [snapshot, setSnapshot] = useState<T>(current)

  const isDirty = useMemo(
    () => JSON.stringify(current) !== JSON.stringify(snapshot),
    [current, snapshot],
  )

  const resetSnapshot = useCallback(
    () => setSnapshot(current),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(current)],
  )

  return { isDirty, resetSnapshot }
}
