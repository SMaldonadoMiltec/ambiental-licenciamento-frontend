/**
 * Regras de domínio para a etapa Dados Gerais do Empreendimento (Step 2).
 *
 * Cada função retorna null quando a regra é satisfeita
 * ou uma mensagem de erro quando há violação.
 */

// ─── Informações Básicas ──────────────────────────────────────────────────────

/** RN: Nome do empreendimento é obrigatório. */
export function validateNome(nome: string): string | null {
  if (!nome.trim()) return 'Nome é obrigatório.'
  return null
}

/** RN: Situação do empreendimento é obrigatória. */
export function validateSituacao(situacaoId: number | ''): string | null {
  if (!situacaoId) return 'Situação é obrigatória.'
  return null
}

/** RN: Horário Final deve ser posterior ao Horário Inicial. */
export function validateHorario(inicio: string, fim: string): string | null {
  if (inicio && fim && fim <= inicio)
    return 'Horário Final deve ser posterior ao Horário Inicial.'
  return null
}

// ─── Shapefile ────────────────────────────────────────────────────────────────

/** RN: Shapefile do empreendimento é obrigatório para avançar. */
export function validateShapefileObrigatorio(temArquivo: boolean): string | null {
  if (!temArquivo) return 'Shapefile do empreendimento é obrigatório.'
  return null
}

// ─── Partícipes ───────────────────────────────────────────────────────────────

/** RN: Papel do usuário logado deve ser selecionado. */
export function validatePapelLogado(roleId: number | 0, forSave = false): string | null {
  if (!roleId)
    return forSave
      ? 'Selecione o papel do usuário logado antes de salvar.'
      : 'Selecione o papel do usuário logado.'
  return null
}

/** RN: Procurador deve ter outorgante (Requerente) vinculado. */
export function validateOutorgante(isProcurador: boolean, temOutorgante: boolean): string | null {
  if (isProcurador && !temOutorgante)
    return 'Selecione o outorgante (Requerente).'
  return null
}

/** RN: Deve haver ao menos um partícipe com papel de Requerente. */
export function validateRequerente(count: number): string | null {
  if (count === 0)
    return 'É necessário ao menos um partícipe com papel de Requerente.'
  return null
}

// ─── Vínculo entre Step 1 e Step 2 ───────────────────────────────────────────

/** RN: Step 1 (Imóvel) deve ter ao menos um imóvel para salvar o Step 2. */
export function validateStep1Presente(properties: unknown[]): string | null {
  if (!properties || properties.length === 0)
    return 'Retorne à etapa anterior e adicione ao menos um imóvel antes de salvar.'
  return null
}

// ─── Validação completa ───────────────────────────────────────────────────────

export interface DadosGeraisValidationInput {
  properties: unknown[]
  nome: string
  situacaoId: number | ''
  shapefileInformado: boolean
  horarioInicio: string
  horarioFim: string
  papelLogadoId: number
  isProcurador: boolean
  temOutorgante: boolean
  requerenteCount: number
}

/**
 * Valida todos os campos do Step 2.
 *
 * @param forSave  true = validação parcial (Salvar Progresso),
 *                 false = validação completa (Próximo)
 * @returns Objeto com chave→mensagem de erro. Vazio = sem erros.
 */
export function validateDadosGerais(
  input: DadosGeraisValidationInput,
  forSave = false,
): Record<string, string> {
  const errs: Record<string, string> = {}

  const step1Err = validateStep1Presente(input.properties)
  if (step1Err) errs.step1 = step1Err

  const nomeErr = validateNome(input.nome)
  if (nomeErr) errs.name = nomeErr

  const situacaoErr = validateSituacao(input.situacaoId)
  if (situacaoErr) errs.situacaoId = situacaoErr

  const papelErr = validatePapelLogado(input.papelLogadoId, forSave)
  if (papelErr) errs.loggedRole = papelErr

  if (!forSave) {
    const shapefileErr = validateShapefileObrigatorio(input.shapefileInformado)
    if (shapefileErr) errs.shapefile = shapefileErr

    const horarioErr = validateHorario(input.horarioInicio, input.horarioFim)
    if (horarioErr) errs.horarioFim = horarioErr

    const outorganteErr = validateOutorgante(input.isProcurador, input.temOutorgante)
    if (outorganteErr) errs.grantor = outorganteErr

    const requerenteErr = validateRequerente(input.requerenteCount)
    if (requerenteErr) errs.participants = requerenteErr
  }

  return errs
}
