import { api } from "@services/api";
import type {
  PollutionPotentialResponse,
  PollutionPotentialCreateRequest,
  PollutionPotentialCreateResponse,
  PollutionPotentialUpdateRequest,
  PollutionPotentialUpdateResponse,
  PollutionPotentialDeleteResponse,
  PollutionPotentialSearchRequest,
  PollutionPotentialReorderRequest,
  PollutionPotentialReorderResponse,
} from "@interfaces/pages/potencialPoluidor.interface";
import type { PagedResult } from "@interfaces/pagination.interface";

const BASE = "/PollutionPotential";

export const potencialPoluidorService = {
  search: (body: PollutionPotentialSearchRequest) =>
    api
      .post<PagedResult<PollutionPotentialResponse>>(`${BASE}/search`, body)
      .then((res) => res.data),

  getById: (id: number) =>
    api
      .get<PollutionPotentialResponse>(`${BASE}/${id}`)
      .then((res) => res.data),

  create: (body: PollutionPotentialCreateRequest) =>
    api
      .post<PollutionPotentialCreateResponse>(BASE, body)
      .then((res) => res.data),

  update: (id: number, body: PollutionPotentialUpdateRequest) =>
    api
      .put<PollutionPotentialUpdateResponse>(`${BASE}/${id}`, body)
      .then((res) => res.data),

  delete: (id: number) =>
    api
      .delete<PollutionPotentialDeleteResponse>(`${BASE}/${id}`)
      .then((res) => res.data),

  reorder: (body: PollutionPotentialReorderRequest) =>
    api
      .patch<PollutionPotentialReorderResponse>(`${BASE}/reorder`, body)
      .then((res) => res.data),
} as const;
