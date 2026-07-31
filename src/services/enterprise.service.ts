import { api } from '@services/api'
import type {
  EnterpriseSearchRequest,
  EnterpriseListItem,
  EnterpriseDetail,
  EnterpriseCreateRequest,
  EnterpriseSaveStepRequest,
  EnterpriseSaveResponse,
  EnterpriseOptionsResponse,
  EnterpriseHistoryListItem,
  RegularizationDocument,
  EnterpriseBlockchainDto,
} from '@interfaces/pages/enterprise.interface'
import type { PagedResult } from '@interfaces/pagination.interface'

const BASE = '/EnterpriseWizard'

export const enterpriseService = {
  search: (body: EnterpriseSearchRequest) =>
    api.post<PagedResult<EnterpriseListItem>>(`${BASE}/search`, body).then((r) => r.data),

  getById: (id: number) =>
    api.get<EnterpriseDetail>(`${BASE}/${id}`).then((r) => r.data),

  create: (body: EnterpriseCreateRequest) =>
    api.post<EnterpriseSaveResponse>(BASE, body).then((r) => r.data),

  saveStep: (id: number, body: EnterpriseSaveStepRequest) =>
    api.put<EnterpriseSaveResponse>(`${BASE}/${id}/step`, body).then((r) => r.data),

  delete: (id: number) =>
    api.delete<{ message: string }>(`${BASE}/${id}`).then((r) => r.data),

  deleteActivity: (id: number, activityId: number) =>
    api.delete(`${BASE}/${id}/activities/${activityId}`).then((r) => r.data),

  getOptions: () =>
    api.get<EnterpriseOptionsResponse>(`${BASE}/options`).then((r) => r.data),

  getHistory: (id: number, page = 1, pageSize = 10) =>
    api.get<PagedResult<EnterpriseHistoryListItem>>(`${BASE}/${id}/history`, { params: { page, pageSize } }).then((r) => r.data),

  getBlockchain: (id: number) =>
    api.get<EnterpriseBlockchainDto[]>(`${BASE}/${id}/blockchain`).then((r) => r.data),

  // Documentos de regularização
  listRegularizationDocuments: (id: number) =>
    api.get<RegularizationDocument[]>(`${BASE}/${id}/documentos-regularizacao`).then((r) => r.data),

  addRegularizationDocument: async (id: number, layerType: number, file: File) => {
    const formData = new FormData()
    formData.append('layerType', layerType.toString())
    formData.append('file', file)
    return api.post<RegularizationDocument>(`${BASE}/${id}/documentos-regularizacao`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },

  removeRegularizationDocument: (id: number, documentId: number) =>
    api.delete(`${BASE}/${id}/documentos-regularizacao/${documentId}`).then((r) => r.data),

  getRegularizationDocumentDownloadUrl: (enterpriseId: number, documentId: number) =>
    api.get<{ url: string }>(`${BASE}/${enterpriseId}/documentos-regularizacao/${documentId}/download`).then((r) => r.data.url),

  // Tipos de documento de regularização (camadas geo)
  listRegularizationDocumentTypes: () =>
    api.get<Array<{ id: number; nome: string }>>(`${BASE}/tipos-documento-regularizacao`).then((r) => r.data),
} as const
