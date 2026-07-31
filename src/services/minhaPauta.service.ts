import { api } from '@services/api'
import { type ReviewResponse } from '@services/processRequest.service'

export interface MinhaPautaItem {
  id: number
  numeroProcesso: string | null
  requerente: string
  atividadePrimaria: string
  situacaoId: number | null
  situacaoNome: string
  etapaNome: string
  dataFormacao: string | null
}

export interface MinhaPautaSearchResponse {
  data: MinhaPautaItem[]
  totalItems: number
  page: number
  pageSize: number
  totalPages: number
}

export interface MinhaPautaSearchRequest {
  search?: string
  situacaoId?: number
  page?: number
  pageSize?: number
}

export interface EtapaAnaliseTecnica {
  etapaId: number
  nome: string
  concluida: boolean
  situacaoId: number | null
  justificativa: string | null
  dataConclusao: string | null
}

export interface AnaliseTecnicaResponse {
  review: ReviewResponse
  etapaNome: string | null
  etapas: EtapaAnaliseTecnica[]
}

const BASE = '/MinhaPauta'

export const minhaPautaService = {
  search: (params: MinhaPautaSearchRequest) =>
    api.get<MinhaPautaSearchResponse>(BASE, { params }).then((r) => r.data),
  getAnalisar: (id: number) =>
    api.get<ReviewResponse>(`${BASE}/${id}`).then((r) => r.data),
  getAnaliseTecnica: (id: number) =>
    api.get<AnaliseTecnicaResponse>(`${BASE}/${id}/analise`).then((r) => r.data),
  concluirEtapa: (id: number, etapaId: number, situacaoId: number, justificativa?: string) =>
    api.post<void>(`${BASE}/${id}/analise/etapas/${etapaId}/concluir`, { situacaoId, justificativa }).then((r) => r.data),
  desfazerConclusao: (id: number, etapaId: number) =>
    api.post<void>(`${BASE}/${id}/analise/etapas/${etapaId}/desfazer`).then((r) => r.data),
}
