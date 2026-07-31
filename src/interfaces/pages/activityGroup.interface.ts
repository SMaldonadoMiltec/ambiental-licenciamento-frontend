import type { BaseSearchRequest } from "@interfaces/pagination.interface";

export interface FormGroupResponse {
  id: number;
  name: string;
}

export type ActivityGroupSearchRequest = BaseSearchRequest

export interface ActivityGroupResponse {
  id: number;
  name: string;
  description: string | null;
  formGroups: FormGroupResponse[];
  createdAt: string;
  updatedAt: string | null;
}

export interface ActivityGroupSimpleResponse {
  id: number;
  name: string;
}

export interface ActivityGroupCreateRequest {
  name: string;
  description?: string | null;
  formGroupIds: number[];
}

export interface ActivityGroupUpdateRequest {
  name: string;
  description?: string | null;
  formGroupIds: number[];
}

export interface ActivityGroupCreateResponse {
  message: string;
  data: {
    id: number;
    name: string;
  };
}

export interface ActivityGroupUpdateResponse {
  message: string;
}

export interface ActivityGroupDeleteResponse {
  message: string;
}
