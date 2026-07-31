import { api } from '@services/api'

export interface TramitarProcessoInfo {
  processoId: number
  numeroProcesso: string | null
  etapaAtualId: number | null
  etapaAtualNome: string | null
  centroAtualId: number | null
  centroAtualNome: string | null
  responsavelAtualId: number | null
  responsavelAtualNome: string | null
}

export interface EtapaOption {
  id: number
  nome: string | null
}

export interface CentroOption {
  id: number
  nome: string
  sigla: string | null
}

export interface ResponsavelOption {
  id: number
  nome: string | null
}

export interface TramitarProcessoRequest {
  proximaEtapaId: number
  proximoCentroId: number
  proximoResponsavelId: number | null
  comentario: string
  publico: boolean
}

export interface TramitacaoHistorico {
  id: number
  dataEntrada: string | null
  dataSaida: string | null
  etapaOrigemNome: string | null
  setorOrigemNome: string | null
  responsavelOrigemNome: string | null
  etapaDestinoNome: string | null
  setorDestinoNome: string | null
  responsavelDestinoNome: string | null
  comentario: string | null
  publico: boolean
}

const BASE = '/TramitarProcesso'

export const tramitarService = {
  getInfo: (processoId: number) =>
    api.get<TramitarProcessoInfo>(`${BASE}/${processoId}`).then((r) => r.data),

  getProximasEtapas: (processoId: number) =>
    api.get<EtapaOption[]>(`${BASE}/${processoId}/proximas-etapas`).then((r) => r.data),

  getProximosSetores: (processoId: number, etapaId: number) =>
    api
      .get<CentroOption[]>(`${BASE}/${processoId}/setores`, { params: { etapaId } })
      .then((r) => r.data),

  getProximosResponsaveis: (processoId: number, centroId: number) =>
    api
      .get<ResponsavelOption[]>(`${BASE}/${processoId}/responsaveis`, { params: { centroId } })
      .then((r) => r.data),

  tramitar: (processoId: number, body: TramitarProcessoRequest) =>
    api.post(`${BASE}/${processoId}`, body).then((r) => r.data),

  getTramitacoes: (processoId: number) =>
    api.get<TramitacaoHistorico[]>(`${BASE}/${processoId}/historico`).then((r) => r.data),
}
