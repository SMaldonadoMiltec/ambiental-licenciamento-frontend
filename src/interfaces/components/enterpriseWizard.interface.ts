import type { PropertyResult } from '@services/property.service'

// ── Imóvel Step ───────────────────────────────────────────────────────────────

export interface PropertyEntry {
  key: string
  propertyId?: number
  kind: number
  name: string
  isMinimized: boolean
  saved: boolean
  mapaUrl?: string
  data?: PropertyResult
}

export type CarDataType = {
  id: number
  name?: string
  situation?: string
  municipality?: string
  uf?: string
  municipalityId?: number
  stateId?: number
  totalArea?: number
  isRegular?: boolean
  areas?: Array<{ label: string; value: number; subsection?: string }>
}

export interface ImovelStepProps {
  onNext: () => void
  onCancel: () => void
}

// ── Dados Gerais Step ─────────────────────────────────────────────────────────

export interface ParticipantRow {
  key: string
  personId: number
  personName: string
  document?: string
  roleId: number
  isLoggedUser: boolean
  isGrantor: boolean
}

export interface DadosGeraisStepProps {
  onNext: () => void
  onBack: () => void
  onCancel: () => void
}

// ── Atividades Step ───────────────────────────────────────────────────────────

export interface ActivityRow {
  key: string
  activityId: number
  activityName: string
  code?: string
  pollutionPotential?: string
  pollutionPotentialWeight?: number
  measurementUnit?: string
  measurementUnitTypeSymbol?: string
  shapeRequired: boolean
  quantity: string
  occupiedArea: string
  localFile: File | null
  fileId: string
  fileName: string
  projecaoId: number | ''
  wkt: string
  geoProcessed: boolean
  mapaUrl: string
  pendingDelete?: boolean
}

export interface DivergenceState {
  key: string
  calculatedQty: number
  calculatedAreaM2: number
  declaredQty?: number
  declaredAreaM2?: number
}

export interface AtividadesStepProps {
  onNext: () => void
  onBack: () => void
  onCancel?: () => void
}
