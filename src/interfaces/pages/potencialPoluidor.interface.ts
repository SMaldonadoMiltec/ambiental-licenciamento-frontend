import type { BaseSearchRequest } from "@interfaces/pagination.interface";

// ─── Requests ───────────────────────────────────────────

export interface PollutionPotentialCreateRequest {
  name: string;
}

export interface PollutionPotentialUpdateRequest {
  name: string;
}

export type PollutionPotentialSearchRequest = BaseSearchRequest;

// ─── Responses ──────────────────────────────────────────

export interface PollutionPotentialResponse {
  id: number;
  name: string;
  description: string | null;
  weight: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface PollutionPotentialCreateResponse {
  message: string;
  data: {
    id: number;
    name: string;
    weight: number | null;
    createdAt: string;
  };
}

export interface PollutionPotentialUpdateResponse {
  message: string;
  data: {
    id: number;
    name: string;
    weight: number | null;
    updatedAt: string;
  };
}

export interface PollutionPotentialDeleteResponse {
  message: string;
}

export interface PollutionPotentialReorderRequest {
  ids: number[];
}

export interface PollutionPotentialReorderResponse {
  message: string;
}
