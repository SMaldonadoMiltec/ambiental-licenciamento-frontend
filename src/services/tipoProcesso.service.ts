import { api } from "@services/api";
import type { PagedResult, BaseSearchRequest } from "@interfaces/pagination.interface";

export interface TipoProcessoListItem {
  id: number;
  acronym: string | null;
  name: string;
  workflow: string | null;
}

export interface TipoProcessoRelatedItem {
  id: number;
  required: boolean;
}

export interface TipoProcessoDependency {
  id: number;
  acronym: string | null;
  name: string;
  display: string;
}

export interface TipoProcessoDocument {
  id: number;
  name: string;
  required: boolean;
  isStudy: boolean;
}

export interface TipoProcessoDeterminant {
  id: number;
  title: string;
  number: number | null;
  required: boolean;
}

export interface TipoProcessoDetail {
  id: number;
  acronym: string | null;
  name: string;
  description: string | null;
  categoryId: number;
  category: string | null;
  workflowId: number | null;
  workflowName: string | null;
  defaultDeadlineDays: number | null;
  complianceDeadlineDays: number | null;
  emailConfirmationDeadlineDays: number | null;
  validityPeriod: number | null;
  timeUnit: string | null;
  pendingOfficesLimit: number | null;
  dependencies: TipoProcessoDependency[];
  documents: TipoProcessoDocument[];
  determinants: TipoProcessoDeterminant[];
}

export interface TipoProcessoCategory {
  id: number;
  value: string;
}

export interface WorkflowOption {
  id: number;
  name: string;
}

export interface DocumentOption {
  id: number;
  name: string;
  description: string | null;
  isStudy: boolean;
}

export interface DeterminantOption {
  id: number;
  title: string;
  number: number | null;
}

export interface TipoProcessoFormData {
  acronym: string;
  name: string;
  categoryId: number;
  description?: string;
  workflowId?: number | null;
  defaultDeadlineDays?: number | null;
  complianceDeadlineDays?: number | null;
  emailConfirmationDeadlineDays?: number | null;
  validityPeriod?: number | null;
  timeUnit?: string | null;
  pendingOfficesLimit?: number | null;
  dependencies: number[];
  documents: TipoProcessoRelatedItem[];
  determinants: number[];
}

const BASE = "/ProcessType";

export const tipoProcessoService = {
  search: (body: BaseSearchRequest) =>
    api.post<PagedResult<TipoProcessoListItem>>(`${BASE}/search`, body).then((res) => res.data),

  getById: (id: number) =>
    api.get<TipoProcessoDetail>(`${BASE}/${id}`).then((res) => res.data),

  create: (body: TipoProcessoFormData) =>
    api.post<{ message: string; data: TipoProcessoDetail }>(BASE, body).then((res) => res.data),

  update: (id: number, body: TipoProcessoFormData) =>
    api.put<{ message: string; data: TipoProcessoDetail }>(`${BASE}/${id}`, body).then((res) => res.data),

  delete: (id: number) =>
    api.delete<{ message: string }>(`${BASE}/${id}`).then((res) => res.data),

  getCategories: () =>
    api.get<TipoProcessoCategory[]>(`${BASE}/options/categories`).then((res) => res.data),

  getWorkflows: () =>
    api.get<WorkflowOption[]>(`${BASE}/options/workflows`).then((res) => res.data),

  getDependencies: (excludeId?: number) =>
    api.get<TipoProcessoDependency[]>(`${BASE}/options/dependencies`, { params: { excludeId } }).then((res) => res.data),

  searchDocuments: (search?: string, page?: number, pageSize?: number) =>
    api.get<PagedResult<DocumentOption>>(`${BASE}/options/documents`, { params: { search, page, pageSize } }).then((res) => res.data),

  searchDeterminants: (search?: string, page?: number, pageSize?: number) =>
    api.get<PagedResult<DeterminantOption>>(`${BASE}/options/determinants`, { params: { search, page, pageSize } }).then((res) => res.data),
} as const;
