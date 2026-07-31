import { api } from '@services/api'
import type { ActivityDetail } from '@interfaces/pages/atividade.interface'

export interface ActivityOption {
  id: number
  name: string
  code?: string
  pollutionPotential?: string
  pollutionPotentialWeight?: number
  measurementUnit?: string
  measurementUnitTypeSymbol?: string
  shapeRequired?: boolean
  activityGroupId?: number
}

export const activityService = {
  search: (search?: string, page = 1, pageSize = 50) =>
    api.post<{ data: ActivityOption[]; totalItems: number }>('/Activity/search', { search, page, pageSize })
      .then((r) => r.data.data),

  getById: (id: number) =>
    api.get<ActivityDetail>(`/Activity/${id}`).then((r) => r.data),
} as const
