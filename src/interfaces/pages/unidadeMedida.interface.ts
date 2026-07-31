import type { BaseSearchRequest } from "@interfaces/pagination.interface";

// ─── Tipo de Unidade ─────────────────────────────────────

export interface MeasurementUnitTypeResponse {
  id: number;
  name: string;
  symbol: string | null;
}

// ─── Requests ───────────────────────────────────────────

export interface MeasurementUnitCreateRequest {
  name: string;
  fkTipoUnidade: number;
}

export interface MeasurementUnitUpdateRequest {
  name: string;
  fkTipoUnidade: number;
}

export type MeasurementUnitSearchRequest = BaseSearchRequest;

// ─── Responses ──────────────────────────────────────────

export interface MeasurementUnitResponse {
  id: number;
  name: string;
  fkTipoUnidade: number;
  tipoNome: string | null;
  tipoSimbolo: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface MeasurementUnitCreateResponse {
  message: string;
  data: {
    id: number;
    name: string;
    fkTipoUnidade: number;
    createdAt: string;
  };
}

export interface MeasurementUnitUpdateResponse {
  message: string;
  data: {
    id: number;
    name: string;
    fkTipoUnidade: number;
    updatedAt: string;
  };
}

export interface MeasurementUnitDeleteResponse {
  message: string;
}
