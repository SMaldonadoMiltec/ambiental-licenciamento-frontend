import { api } from "@services/api";
import type {
  DeterminanteResponse,
  DeterminanteSimpleResponse,
  DeterminanteCreateRequest,
  DeterminanteCreateResponse,
  DeterminanteUpdateRequest,
  DeterminanteUpdateResponse,
  DeterminanteDeactivateResponse,
  DeterminanteDeleteResponse,
  DeterminanteSearchRequest,
} from "@interfaces/pages/determinante.interface";
import type { PagedResult } from "@interfaces/pagination.interface";

const BASE = "/Determinant";

export const determinanteService = {
  search: (body: DeterminanteSearchRequest) =>
    api
      .post<PagedResult<DeterminanteResponse>>(`${BASE}/search`, body)
      .then((res) => res.data),

  getAll: () =>
    api
      .get<DeterminanteSimpleResponse[]>(`${BASE}/all`)
      .then((res) => res.data),

  getById: (id: number) =>
    api.get<DeterminanteResponse>(`${BASE}/${id}`).then((res) => res.data),

  create: (body: DeterminanteCreateRequest) =>
    api.post<DeterminanteCreateResponse>(BASE, body).then((res) => res.data),

  update: (id: number, body: DeterminanteUpdateRequest) =>
    api
      .put<DeterminanteUpdateResponse>(`${BASE}/${id}`, body)
      .then((res) => res.data),

  deactivate: (id: number) =>
    api
      .patch<DeterminanteDeactivateResponse>(`${BASE}/${id}/deactivate`)
      .then((res) => res.data),

  delete: (id: number) =>
    api
      .delete<DeterminanteDeleteResponse>(`${BASE}/${id}`)
      .then((res) => res.data),
} as const;
