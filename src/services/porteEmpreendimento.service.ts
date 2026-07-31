import { api } from "@services/api";
import type {
  EnterpriseSizeResponse,
  EnterpriseSizeCreateRequest,
  EnterpriseSizeCreateResponse,
  EnterpriseSizeUpdateRequest,
  EnterpriseSizeUpdateResponse,
  EnterpriseSizeDeleteResponse,
  EnterpriseSizeSearchRequest,
} from "@interfaces/pages/porteEmpreendimento.interface";
import type { PagedResult } from "@interfaces/pagination.interface";

const BASE = "/EnterpriseSize";

export const porteEmpreendimentoService = {
  search: (body: EnterpriseSizeSearchRequest) =>
    api
      .post<PagedResult<EnterpriseSizeResponse>>(`${BASE}/search`, body)
      .then((res) => res.data),

  getById: (id: number) =>
    api.get<EnterpriseSizeResponse>(`${BASE}/${id}`).then((res) => res.data),

  create: (body: EnterpriseSizeCreateRequest) =>
    api.post<EnterpriseSizeCreateResponse>(BASE, body).then((res) => res.data),

  update: (id: number, body: EnterpriseSizeUpdateRequest) =>
    api
      .put<EnterpriseSizeUpdateResponse>(`${BASE}/${id}`, body)
      .then((res) => res.data),

  delete: (id: number) =>
    api
      .delete<EnterpriseSizeDeleteResponse>(`${BASE}/${id}`)
      .then((res) => res.data),
} as const;
