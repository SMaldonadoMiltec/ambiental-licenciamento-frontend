const CAR_REGEX_1 = /^CAR-[A-Z]{2}\d+$/i
const CAR_REGEX_2 =
  /^[A-Z]{2}-\d+-[A-Za-z0-9]{4}\.[A-Za-z0-9]{4}\.[A-Za-z0-9]{4}\.[A-Za-z0-9]{4}\.[A-Za-z0-9]{4}\.[A-Za-z0-9]{4}\.[A-Za-z0-9]{4}\.[A-Za-z0-9]{4}$/i

/** Verifica se o valor digitado é um número de CAR (qualquer dos dois formatos aceitos). */
export function isCarNumber(value: string): boolean {
  return CAR_REGEX_1.test(value.trim()) || CAR_REGEX_2.test(value.trim())
}

/**
 * Valida se os dígitos correspondem a um CPF (11) ou CNPJ (14).
 * Retorna null quando válido, ou a mensagem de erro quando inválido.
 */
export function validateDocumentDigits(digits: string): string | null {
  if (digits.length !== 11 && digits.length !== 14)
    return 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).'
  return null
}

/**
 * Valida se o tipo do imóvel a vincular não conflita com o já vinculado.
 * Retorna null quando válido, ou a mensagem de erro quando inválido.
 */
export function validateNotMixedKind(
  existingKind: number | undefined,
  targetKind: number,
  existingKindName?: string,
): string | null {
  if (existingKind !== undefined && existingKind !== targetKind)
    return `Todos os imóveis devem ser do mesmo tipo. Já há um imóvel do tipo "${existingKindName ?? existingKind}" vinculado.`
  return null
}

/**
 * Valida se o imóvel candidato ainda não está vinculado à lista atual.
 * Retorna null quando válido, ou a mensagem de erro quando inválido.
 */
export function validateNotAlreadyLinked(linkedIds: number[], candidateId: number): string | null {
  if (linkedIds.includes(candidateId))
    return 'Este imóvel já está vinculado.'
  return null
}

/**
 * Valida se há ao menos um imóvel salvo para prosseguir.
 * Retorna null quando válido, ou a mensagem de erro quando inválido.
 */
export function validateHasProperties(savedCount: number): string | null {
  if (savedCount === 0)
    return 'Adicione ao menos um imóvel antes de continuar.'
  return null
}

/**
 * Valida se o tipo de imóvel foi selecionado antes de realizar a busca.
 * Retorna null quando válido, ou a mensagem de erro quando inválido.
 */
export function validateKindSelected(selectedKind: number | ''): string | null {
  if (!selectedKind)
    return 'Selecione o tipo de imóvel antes de continuar.'
  return null
}

/**
 * Valida se o campo de busca não está vazio.
 * Retorna null quando válido, ou a mensagem de erro quando inválido.
 */
export function validateSearchInput(value: string): string | null {
  if (!value.trim())
    return 'Informe o número do CAR ou o CPF/CNPJ.'
  return null
}
