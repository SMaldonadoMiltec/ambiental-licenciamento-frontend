import { api } from "@services/api";
import type {
  ActivitySearchRequest,
  ActivityListItem,
  ActivityDetail,
  ActivityCreateRequest,
  ActivityCreateResponse,
  ActivityUpdateRequest,
  ActivityUpdateResponse,
  ActivityDeleteResponse,
  GeometryTypeOption,
  LicensingDeterminantOption,
  ActivityProcessTypePreload,
  CnaeOption,
} from "@interfaces/pages/atividade.interface";
import type { PagedResult } from "@interfaces/pagination.interface";

const BASE = "/Activity";

export const atividadeService = {
  search: (body: ActivitySearchRequest) =>
    api
      .post<PagedResult<ActivityListItem>>(`${BASE}/search`, body)
      .then((res) => res.data),

  getById: (id: number) =>
    api.get<ActivityDetail>(`${BASE}/${id}`).then((res) => res.data),

  create: (body: ActivityCreateRequest) =>
    api.post<ActivityCreateResponse>(BASE, body).then((res) => res.data),

  update: (id: number, body: ActivityUpdateRequest) =>
    api.put<ActivityUpdateResponse>(`${BASE}/${id}`, body).then((res) => res.data),

  delete: (id: number) =>
    api.delete<ActivityDeleteResponse>(`${BASE}/${id}`).then((res) => res.data),

  getGeometryTypes: () =>
    api
      .get<GeometryTypeOption[]>(`${BASE}/options/geometry-types`)
      .then((res) => res.data),

  getLicensingDeterminants: () =>
    api
      .get<LicensingDeterminantOption[]>(`${BASE}/options/licensing-determinants`)
      .then((res) => res.data),

  getProcessTypePreload: (processTypeId: number) =>
    api
      .get<ActivityProcessTypePreload>(
        `${BASE}/options/process-type-preload/${processTypeId}`
      )
      .then((res) => res.data),

  getCnaeOptions: (search: string) =>
    api
      .get<CnaeOption[]>(`${BASE}/options/cnae`, { params: { search } })
      .then((res) => res.data),
} as const;
