import type { BaseSearchRequest } from "@interfaces/pagination.interface";


export interface GeometryTypeOption {
  id: number;
  name: string;
}

export interface CnaeOption {
  id: string;
  descricao: string;
}

export interface LicensingDeterminantOption {
  id: number;
  description: string;
}

export type ActivitySearchRequest = BaseSearchRequest;

export interface ActivityListItem {
  id: number;
  name: string;
  code?: string | null;
  pollutionPotential: string | null;
}


export interface ActivityRelatedItem {
  id: number;
  required: boolean;
}


export interface ActivityProcessTypeInput {
  processTypeId: number;
}

export interface ActivityDocumentInput {
  documentId: number;
  isRequired: boolean;
  processTypeId?: number;
}

export interface ActivityDeterminantInput {
  determinantId: number;
  processTypeId?: number;
}


export interface ActivitySizeInput {
  enterpriseSizeId: number;
  rangeStart: number | null;
  rangeEnd: number | null;
}


export interface ActivityCreateRequest {
  name: string;
  activityGroupId: number;
  measurementUnitId: number;
  pollutionPotentialId: number;
  shapeRequired: boolean;
  geometryTypeId: number;
  code?: string | null;
  cnaeCode?: string | null;
  cnaeDescription?: string | null;
  sizes: ActivitySizeInput[];
  processTypes: ActivityProcessTypeInput[];
  documents: ActivityDocumentInput[];
  determinants: ActivityDeterminantInput[];
}

export type ActivityUpdateRequest = ActivityCreateRequest;


export interface ActivitySizeDetail {
  id: number;
  enterpriseSizeId: number;
  enterpriseSizeName: string;
  rangeStart: number | null;
  rangeEnd: number | null;
}

export interface ActivityDocumentDetail {
  id: number;
  documentId: number;
  name: string;
  isRequired: boolean;
  isStudy: boolean;
  isPreloaded: boolean;
  activityProcessTypeId?: number | null;
}

export interface ActivityDeterminantDetail {
  id: number;
  determinantId: number;
  description: string;
  isPreloaded: boolean;
  activityProcessTypeId?: number;
}

export interface ActivityProcessTypeDetail {
  id: number;
  processTypeId: number;
  processTypeName: string;
}

export interface ActivityDetail {
  id: number;
  name: string;
  activityGroupId: number;
  activityGroupName: string;
  measurementUnitId: number;
  measurementUnitName: string;
  measurementUnitTypeSymbol?: string;
  pollutionPotentialId: number;
  pollutionPotentialName: string;
  shapeRequired: boolean;
  geometryTypeId: number;
  geometryTypeName: string;
  code?: string | null;
  cnaeCode?: string | null;
  cnaeDescription?: string | null;
  sizes: ActivitySizeDetail[];
  processTypes: ActivityProcessTypeDetail[];
  documents: ActivityDocumentDetail[];
  determinants: ActivityDeterminantDetail[];
}


export interface ActivityCreateResponse {
  message: string;
  data: ActivityDetail;
}

export interface ActivityUpdateResponse {
  message: string;
  data: ActivityDetail;
}

export interface ActivityDeleteResponse {
  message: string;
}

export interface ActivityProcessTypePreload {
  documents: ActivityRelatedItem[];
  determinants: ActivityRelatedItem[];
}
