import type { BaseSearchRequest } from "@interfaces/pagination.interface";

export interface EnterpriseSizeCreateRequest {
  name: string;
}

export interface EnterpriseSizeUpdateRequest {
  name: string;
}

export type EnterpriseSizeSearchRequest = BaseSearchRequest;

export interface EnterpriseSizeResponse {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface EnterpriseSizeCreateResponse {
  message: string;
  data: {
    id: number;
    name: string;
  };
}

export interface EnterpriseSizeUpdateResponse {
  message: string;
}

export interface EnterpriseSizeDeleteResponse {
  message: string;
}
