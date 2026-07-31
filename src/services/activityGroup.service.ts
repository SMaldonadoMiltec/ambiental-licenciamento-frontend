import { api } from "@services/api";
import type {
  ActivityGroupSearchRequest,
  ActivityGroupSimpleResponse,
  ActivityGroupResponse,
  ActivityGroupCreateRequest,
  ActivityGroupCreateResponse,
  ActivityGroupUpdateRequest,
  ActivityGroupUpdateResponse,
  ActivityGroupDeleteResponse,
  FormGroupResponse,
} from "@interfaces/pages/activityGroup.interface";
import type { PagedResult } from "@interfaces/pagination.interface";

const BASE = "/ActivityGroup";

export const activityGroupService = {
  search: (body: ActivityGroupSearchRequest) =>
    api
      .post<PagedResult<ActivityGroupSimpleResponse>>(`${BASE}/search`, body)
      .then((res) => res.data),

  getById: (id: number) =>
    api.get<ActivityGroupResponse>(`${BASE}/${id}`).then((res) => res.data),

  getFormGroups: () =>
    api.get<FormGroupResponse[]>(`${BASE}/form-groups`).then((res) => res.data),

  create: (body: ActivityGroupCreateRequest) =>
    api
      .post<ActivityGroupCreateResponse>(BASE, body)
      .then((res) => res.data),

  update: (id: number, body: ActivityGroupUpdateRequest) =>
    api
      .put<ActivityGroupUpdateResponse>(`${BASE}/${id}`, body)
      .then((res) => res.data),

  delete: (id: number) =>
    api
      .delete<ActivityGroupDeleteResponse>(`${BASE}/${id}`)
      .then((res) => res.data),
} as const;
