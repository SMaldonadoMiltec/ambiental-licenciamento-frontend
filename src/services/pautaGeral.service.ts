import { api } from '@services/api'

export interface PautaGeralItem {
  id: number
  numeroProcesso: string | null
  requerente: string
  atividadePrimaria: string
  situacaoId: number | null
  situacaoNome: string
  estagioNome: string
  dataFormacao: string | null
}

export interface AssumirProcessoModal {
  id: number
  numeroProcesso: string | null
  requerente: string
  dataSolicitacao: string | null
  responsavelTecnico: string | null
  nrEmpreendimento: string
  nomeEmpreendimento: string
  atividadesRealizadas: string[]
}

export interface PautaGeralSearchResponse {
  centroNomes: string[]
  data: PautaGeralItem[]
  totalItems: number
  page: number
  pageSize: number
  totalPages: number
}

export interface PautaGeralSearchRequest {
  search?: string
  situacaoId?: number
  page?: number
  pageSize?: number
}

const BASE = '/PautaGeral'

export const pautaGeralService = {
  search: (params: PautaGeralSearchRequest) =>
    api
      .get<PautaGeralSearchResponse>(BASE, { params })
      .then((r) => r.data),

  getAssumirModal: (id: number) =>
    api
      .get<AssumirProcessoModal>(`${BASE}/${id}/assumir`)
      .then((r) => r.data),

  assumir: (id: number) =>
    api.post(`${BASE}/${id}/assumir`).then((r) => r.data),
}
