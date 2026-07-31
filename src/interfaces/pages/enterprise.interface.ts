export interface EnterpriseSituationOption {
  id: number
  name: string
}

export interface EnterpriseRoleOption {
  id: number
  name: string
}

export interface ProjectionOption {
  id: number
  name: string
  codigo?: string
}

export interface EnterpriseOptionsResponse {
  situacoes: EnterpriseSituationOption[]
  roles: EnterpriseRoleOption[]
  projecoes: ProjectionOption[]
}

export interface EnterpriseSearchRequest {
  search?: string
  page?: number
  pageSize?: number
}

export interface EnterpriseListItem {
  id: number
  nrEmpreendimento?: string
  name: string
  primaryActivity?: string
  situacaoCadastroId?: number
  situacaoCadastro: string
  canEdit: boolean
}

// ── Participant ────────────────────────────────────────────────────────────────
export interface EnterpriseParticipantDto {
  id: number
  personId: number
  personName: string
  roleId: number
  roleName: string
  isRequester: boolean
}

export interface EnterpriseParticipantInput {
  personId: number
  personName?: string
  document?: string
  roleId: number
  isRequester?: boolean
  isGrantor?: boolean
}

// ── Property ──────────────────────────────────────────────────────────────────
export interface EnterprisePropertyDto {
  id: number
  propertyId: number
  propertyName: string
  propertyType?: string
  ownerDocument?: string
}

export interface EnterprisePropertyInput {
  propertyId: number
  propertyName?: string
  propertyKind?: number
}

// ── Activity ──────────────────────────────────────────────────────────────────
export interface EnterpriseActivityDto {
  id: number
  activityId: number
  activityName: string
  code?: string
  activityGroupId?: number
  pollutionPotential?: string
  pollutionPotentialWeight?: number
  measurementUnit?: string
  measurementUnitTypeSymbol?: string
  shapeRequired: boolean
  quantity?: number
  occupiedArea?: number
  shapefilePath?: string
  shapefileName?: string
  mapaUrl?: string
  referenceSystemId?: number
  referenceSystemName?: string
  isPrimary: boolean
  order: number
}

export interface EnterpriseActivityInput {
  activityId: number
  activityName?: string
  code?: string
  activityGroupId?: number
  pollutionPotential?: string
  pollutionPotentialWeight?: number
  measurementUnit?: string
  quantity?: number
  occupiedArea?: number
  shapefilePath?: string
  shapefileName?: string
  mapaUrl?: string
  referenceSystemId?: number
  isPrimary?: boolean
  order: number
  shapeRequired?: boolean
  geometryTypeName?: string
  measurementUnitTypeSymbol?: string
  measurementUnitId?: number
}

// ── Regularization Document ───────────────────────────────────────────────────
export interface RegularizationDocument {
  id?: number
  layerType: number
  layerName: string
  filePath: string
  originalFileName: string
  fileSize: number
  uploadDate?: string
}

export interface EnterpriseRegularizationDocumentDto {
  id: number
  layerType?: number
  layerName?: string
  filePath?: string
  originalFileName?: string
  fileSize?: number
  uploadDate?: string
}

export interface EnterpriseRegularizationDocumentInput {
  layerType?: number
  layerName?: string
  filePath?: string
  originalFileName?: string
  fileSize?: number
}

// ── Characterization ──────────────────────────────────────────────────────────
export interface CombustivelDto {
  id: number
  combustivelId: number
  equipamentoConsumidor: string
  quantidade: number
  unidadeMedidaId: number
  tipoFonteId: number
}

export interface ResiduoDto {
  id: number
  quantidade: number
  destinoCategoriaResiduoId: number
  tipoCategoriaSaudeResiduoId: number
  nmComponentes: string
  origemResiduoId: number
  destinoFinalResiduoId: number
  tratamentoResiduoId: number
  tipoCategoriaInfoResiduoId: number
  quantidadeDiaria: number
}

export interface EnterpriseCaracterizacaoDto {
  respostas: Record<number, string | null>
  combustiveis: CombustivelDto[]
  residuos: ResiduoDto[]
}

export interface CombustivelInput {
  combustivelId: number
  equipamentoConsumidor: string
  quantidade: number
  unidadeMedidaId: number
  tipoFonteId: number
}

export interface ResiduoInput {
  quantidade: number
  destinoCategoriaResiduoId: number
  tipoCategoriaSaudeResiduoId: number
  nmComponentes: string
  origemResiduoId: number
  destinoFinalResiduoId: number
  tratamentoResiduoId: number
  tipoCategoriaInfoResiduoId: number
  quantidadeDiaria: number
}

export interface EnterpriseCaracterizacaoInput {
  respostas: Record<number, string | null>
  combustiveis: CombustivelInput[]
  residuos: ResiduoInput[]
}

// ── Blockchain ────────────────────────────────────────────────────────────────
export interface EnterpriseBlockchainDto {
  id: number
  hash?: string
  miltecId?: string
  isCurrent: boolean
  registeredAt?: string
}

// ── History ───────────────────────────────────────────────────────────────────
export interface EnterpriseHistoryField {
  field: string
  before?: string
  after?: string
}

export interface EnterpriseHistoryListItem {
  id: number
  action: string
  userName: string
  createdAt: string
  summary: string
  fields: EnterpriseHistoryField[]
}

// ── Steps ─────────────────────────────────────────────────────────────────────
// Step 01 — Imóvel
export interface EnterpriseStep1Input {
  properties: EnterprisePropertyInput[]
}

// Step 02 — Dados Gerais
export interface EnterpriseStep2Input {
  name: string
  situacaoEmpreendimentoId?: number
  nrEmpregados?: number
  horarioInicio?: string
  horarioFim?: string
  prazoImplantacaoMeses?: number
  areaConstruidaM2?: number
  projecaoId?: number
  shapefilePath?: string
  nmShapefile?: string
  areaTotalHa?: number
  mapaUrl?: string
  participants: EnterpriseParticipantInput[]
}

export interface EnterpriseStep3Input {
  activities: EnterpriseActivityInput[]
}

export interface EnterpriseStep4Input {
  regularizationDocuments: EnterpriseRegularizationDocumentInput[]
}

export interface EnterpriseStep5Input {
  caracterizacao: EnterpriseCaracterizacaoInput
}

// ── Create / SaveStep ─────────────────────────────────────────────────────────
// Create: apenas Step01 (Imóvel) + Step02 (Dados Gerais)
export interface EnterpriseCreateRequest {
  step1: EnterpriseStep1Input
  step2: EnterpriseStep2Input
  finalize: boolean
}

export interface EnterpriseSaveStepRequest {
  step: number
  step1?: EnterpriseStep1Input
  step2?: EnterpriseStep2Input
  step3?: EnterpriseStep3Input
  step4?: EnterpriseStep4Input
  step5?: EnterpriseStep5Input
  finalize: boolean
}

export interface EnterpriseSaveResponse {
  id: number
  nrEmpreendimento?: string
  situacaoCadastro: string
}

// ── Detail ────────────────────────────────────────────────────────────────────
export interface EnterpriseDetail {
  id: number
  nrEmpreendimento?: string
  name: string
  situacaoEmpreendimentoId?: number
  situacaoEmpreendimentoName?: string
  nrEmpregados?: number
  horarioInicio?: string
  horarioFim?: string
  prazoImplantacaoMeses?: number
  areaConstruidaM2?: number
  projecaoId?: number
  projecaoName?: string
  shapefilePath?: string
  nmShapefile?: string
  areaTotalHa?: number
  mapaUrl?: string
  mapaUrlCruzamento?: string
  situacaoCadastro: string
  createdAt?: string
  updatedAt?: string
  participants: EnterpriseParticipantDto[]
  properties: EnterprisePropertyDto[]
  activities: EnterpriseActivityDto[]
  regularizationDocuments: EnterpriseRegularizationDocumentDto[]
  caracterizacao: EnterpriseCaracterizacaoDto
  blockchainRecords: EnterpriseBlockchainDto[]
}
