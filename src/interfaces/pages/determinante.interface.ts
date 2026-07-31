import type { BaseSearchRequest } from "@interfaces/pagination.interface";

// ─── Requests ───────────────────────────────────────────

export interface DeterminanteCreateRequest {
  description: string;
}

export interface DeterminanteUpdateRequest {
  description: string;
}

export type DeterminanteSearchRequest = BaseSearchRequest;

// ─── Responses ──────────────────────────────────────────

export interface DeterminanteResponse {
  id: number;
  description: string;
  isBlocked: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface DeterminanteSimpleResponse {
  id: number;
  description: string;
}

export interface DeterminanteCreateResponse {
  message: string;
  data: {
    id: number;
    description: string;
    createdAt: string;
  };
}

export interface DeterminanteUpdateResponse {
  message: string;
  data: {
    id: number;
    description: string;
    updatedAt: string;
  };
}

export interface DeterminanteDeactivateResponse {
  message: string;
  data: {
    id: number;
    isBlocked: boolean;
    updatedAt: string;
  };
}

export interface DeterminanteDeleteResponse {
  message: string;
}
