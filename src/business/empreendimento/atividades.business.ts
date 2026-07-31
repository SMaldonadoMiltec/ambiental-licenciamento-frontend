/**
 * Regras de domínio para a etapa Atividades do Empreendimento (Step 3).
 *
 * Cada função retorna null quando a regra é satisfeita
 * ou uma mensagem de erro quando há violação.
 */

// ─── Apresentação ─────────────────────────────────────────────────────────────

/** Retorna true se a unidade de medida é do tipo área (ha ou m²). */
export function isAreaUnit(symbol?: string): boolean {
  if (!symbol) return false
  const s = symbol.toLowerCase()
  return s === 'ha' || s === 'm²' || s === 'm2'
}

/** Retorna a classe CSS de cor correspondente ao potencial poluidor. */
export function pollutionPotentialClass(name?: string): string {
  if (!name) return 'text-gray-400'
  const n = name.toLowerCase()
  if (n.includes('alto') || n.includes('elevado') || n.includes('grande'))
    return 'text-red-600 font-semibold'
  if (n.includes('médio') || n.includes('medio') || n.includes('moderado'))
    return 'text-orange-600 font-semibold'
  if (n.includes('baixo') || n.includes('pequeno') || n.includes('reduzido'))
    return 'text-green-600 font-semibold'
  return 'text-orange-700 font-semibold'
}

// ─── Validação ────────────────────────────────────────────────────────────────

export interface AtividadeValidationRow {
  key: string
  activityName: string
  quantity: string
  occupiedArea: string
  shapeRequired: boolean
  geoProcessed: boolean
}

/**
 * Valida todos os campos do Step 3.
 *
 * @param activities  Lista de atividades a validar.
 * @param forSave     true = validação parcial (Salvar Progresso / Voltar),
 *                    false = validação completa (Próximo).
 * @returns Objeto com chave→mensagem de erro. Vazio = sem erros.
 *          Também retorna `toastMessages` para exibir via toast.
 */
export function validateAtividades(
  activities: AtividadeValidationRow[],
  forSave = false,
): { errors: Record<string, string>; toastMessages: string[] } {
  const errors: Record<string, string> = {}
  const toastMessages: string[] = []

  if (!forSave && activities.length === 0) {
    toastMessages.push('Adicione ao menos uma atividade ao empreendimento.')
    return { errors, toastMessages }
  }

  for (const act of activities) {
    const qty = parseFloat(act.quantity)

    if (!act.quantity || isNaN(qty) || qty <= 0) {
      errors[`qty_${act.key}`] = 'Quantidade obrigatória e deve ser positiva'
      toastMessages.push(`Atividade "${act.activityName}": Quantidade obrigatória e deve ser um valor positivo.`)
    } else {
      const decimalPart = act.quantity.includes('.') ? act.quantity.split('.')[1] : ''
      if (decimalPart.length > 4) {
        errors[`qty_${act.key}`] = 'Quantidade aceita no máximo 4 casas decimais'
        toastMessages.push(`Atividade "${act.activityName}": Quantidade aceita no máximo 4 casas decimais.`)
      }
    }

    if (act.occupiedArea) {
      const area = parseFloat(act.occupiedArea)
      if (isNaN(area) || area < 0) {
        errors[`area_${act.key}`] = 'Área Ocupada inválida'
        toastMessages.push(`Atividade "${act.activityName}": Área Ocupada deve ser um valor não negativo.`)
      }
    }

    if (!forSave && act.shapeRequired && !act.geoProcessed) {
      errors[`shape_${act.key}`] = 'Processe o shapefile obrigatório antes de continuar'
      toastMessages.push(
        `Atividade "${act.activityName}": processe o shapefile obrigatório antes de continuar.`,
      )
    }
  }

  return { errors, toastMessages }
}
