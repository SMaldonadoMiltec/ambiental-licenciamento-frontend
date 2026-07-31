import { api } from "@services/api";
import type {
  MeasurementUnitResponse,
  MeasurementUnitTypeResponse,
  MeasurementUnitCreateRequest,
  MeasurementUnitCreateResponse,
  MeasurementUnitUpdateRequest,
  MeasurementUnitUpdateResponse,
  MeasurementUnitDeleteResponse,
  MeasurementUnitSearchRequest,
} from "@interfaces/pages/unidadeMedida.interface";
import type { PagedResult } from "@interfaces/pagination.interface";

const BASE = "/MeasurementUnit";

export const unidadeMedidaService = {
  listTypes: () =>
    api
      .get<MeasurementUnitTypeResponse[]>(`${BASE}/tipos`)
      .then((res) => res.data),

  search: (body: MeasurementUnitSearchRequest) =>
    api
      .post<PagedResult<MeasurementUnitResponse>>(`${BASE}/search`, body)
      .then((res) => res.data),

  getById: (id: number) =>
    api.get<MeasurementUnitResponse>(`${BASE}/${id}`).then((res) => res.data),

  create: (body: MeasurementUnitCreateRequest) =>
    api.post<MeasurementUnitCreateResponse>(BASE, body).then((res) => res.data),

  update: (id: number, body: MeasurementUnitUpdateRequest) =>
    api
      .put<MeasurementUnitUpdateResponse>(`${BASE}/${id}`, body)
      .then((res) => res.data),

  delete: (id: number) =>
    api
      .delete<MeasurementUnitDeleteResponse>(`${BASE}/${id}`)
      .then((res) => res.data),
} as const;
