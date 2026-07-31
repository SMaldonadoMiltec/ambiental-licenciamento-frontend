import { api } from '@services/api'

export interface Parecer {
  id: number
  data: string
  nomeArquivo: string
  tipoId: number
  tipoNome: string
  autorNome: string
  publico: boolean
  podeExcluir: boolean
  parecer?: string
}

export interface TipoParecer {
  id: number
  valor: string
}

export interface CreateParecerDto {
  tipoId?: number
  publico: boolean
  parecer?: string
}

export interface UpdateParecerDto {
  tipoId?: number
  publico: boolean
  parecer?: string
}

export interface ParecerPagedResult {
  data: Parecer[]
  totalItems: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ParecerSearchParams {
  search?: string
  page?: number
  pageSize?: number
}

const BASE = (processoId: number) => `/processo/${processoId}/pareceres`

export const parecerService = {
  getAll: (processoId: number, params?: ParecerSearchParams) =>
    api.get<ParecerPagedResult>(BASE(processoId), { params }).then((r) => r.data),

  getTipos: (processoId: number) =>
    api.get<TipoParecer[]>(`${BASE(processoId)}/tipos`).then((r) => r.data),

  create: (processoId: number, dto: CreateParecerDto, arquivo: File | null) => {
    const form = new FormData()
    if (dto.tipoId !== undefined && dto.tipoId !== null) form.append('tipoId', String(dto.tipoId))
    form.append('publico', String(dto.publico))
    if (dto.parecer) form.append('parecer', dto.parecer)
    if (arquivo) form.append('arquivo', arquivo)
    return api.post<Parecer>(BASE(processoId), form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },

  getById: (processoId: number, id: number) =>
    api.get<Parecer>(`${BASE(processoId)}/${id}`).then((r) => r.data),

  update: (processoId: number, id: number, dto: UpdateParecerDto, arquivo: File | null) => {
    const form = new FormData()
    if (dto.tipoId !== undefined && dto.tipoId !== null) form.append('tipoId', String(dto.tipoId))
    form.append('publico', String(dto.publico))
    if (dto.parecer) form.append('parecer', dto.parecer)
    if (arquivo) form.append('arquivo', arquivo)
    return api.put<Parecer>(`${BASE(processoId)}/${id}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },

  delete: (processoId: number, id: number) =>
    api.delete(`${BASE(processoId)}/${id}`).then((r) => r.data),

  getDownloadUrl: (processoId: number, id: number) =>
    api.get<{ url: string }>(`${BASE(processoId)}/${id}/download`).then((r) => r.data.url),
} as const
