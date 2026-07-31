import { api } from '@services/api'

export interface CondicionanteEspecifica {
  id: number
  ordem: number | null
  descricao: string
  dataCriacao: string | null
  bloqueada: boolean
}

export interface CreateCondicionanteDto {
  descricao: string
  ordem?: number
}

export interface UpdateCondicionanteDto {
  descricao: string
}

export interface ReorderCondicionanteItem {
  id: number
  ordem: number
}

const BASE = (processoId: number) => `/processo/${processoId}/condicionantes`

export const condicionanteService = {
  getAll: (processoId: number) =>
    api.get<CondicionanteEspecifica[]>(BASE(processoId)).then((r) => r.data),

  create: (processoId: number, dto: CreateCondicionanteDto) =>
    api.post<CondicionanteEspecifica>(BASE(processoId), dto).then((r) => r.data),

  update: (processoId: number, id: number, dto: UpdateCondicionanteDto) =>
    api.put<CondicionanteEspecifica>(`${BASE(processoId)}/${id}`, dto).then((r) => r.data),

  delete: (processoId: number, id: number) =>
    api.delete(`${BASE(processoId)}/${id}`).then((r) => r.data),

  reorder: (processoId: number, items: ReorderCondicionanteItem[]) =>
    api.patch(`${BASE(processoId)}/reordenar`, items).then((r) => r.data),
} as const
