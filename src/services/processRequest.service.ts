import { api } from "@services/api";
import type { EnterpriseCaracterizacaoDto } from "@interfaces/pages/enterprise.interface";

const BASE = "/process-request";

export interface LicenseTypeOption {
  id: number;
  name: string;
  acronym: string | null;
  licenseTypeId: number | null;
  defaultValidity: number | null;
}

export interface PreviousLicenseBody {
  numeroLicenca: string;
  validade?: string | null;
  orgaoEmissor?: string | null;
}

export interface CreateLicenseStepBody {
  licenseTypeId: number;
  previousLicense?: PreviousLicenseBody | null;
}

export interface CreateLicenseStepResponse {
  message: string;
  processRequestId: number;
}

export interface EligibleEnterpriseParticipant {
  name: string;
  role: string;
  isCurrentUser: boolean;
}

export interface EligibleEnterprise {
  id: number;
  name: string;
  nrEmpreendimento: string | null;
  isEligible: boolean;
  blockReasons: string[];
  userRole: string | null;
  participants: EligibleEnterpriseParticipant[];
}

export interface StepBody {
  step: number;
  licenseStep?: CreateLicenseStepBody;
  enterpriseStep?: {
    enterpriseId: number;
  };
  participantsStep?: {
    participants: { personId: number; roleId: number }[];
  };
}

export interface EnterpriseParticipant {
  personId: number;
  name: string;
  document: string;
  roleId: number;
  roleName: string;
}

export interface ParticipantsResponse {
  enterpriseParticipants: EnterpriseParticipant[];
  requestParticipants: EnterpriseParticipant[];
}

export interface ParticipantSearchResult {
  personId: number;
  name: string;
  document: string;
}

export interface ParticipantRole {
  id: number;
  name: string;
  isRequerente: boolean;
  isProcurador: boolean;
}

export interface RequiredDocument {
  documentId: number;
  documentName: string | null;
  isRequired: boolean;
  personId: number | null;
  personName: string | null;
  /** Documento enviado nesta solicitação (chave Minio). */
  uploadedCdMinio: string | null;
  uploadedArquivo: string | null;
  /** Documento pré-carregado do cadastro pessoal do partícipe. */
  preloadedArquivo: string | null;
  /** Seção de referência à qual o documento pertence (f_DocumentoReferente). */
  documentoReferenteId: number | null;
  documentoReferenteName: string | null;
  /** Atividade à qual o documento pertence (somente em activityDocuments). */
  activityTypeId: number | null;
  activityTypeName: string | null;
  /** Situação da análise do documento (ex.: "Aprovado", "Pendente"). */
  situacaoDocumento: string | null;
  /** Extensões permitidas para upload deste documento (ex.: ["pdf", "jpg"]). */
  allowedExtensions: string[];
}

export interface DocumentsStepResponse {
  processTypeName: string | null;
  processTypeDocuments: RequiredDocument[];
  activityDocuments: RequiredDocument[];
}

export interface ReviewLicenseSection {
  licenseTypeId: number;
  licenseTypeName: string | null;
  hasPreviousLicense: boolean;
  numeroLicencaAnterior: string | null;
  dataValidadeAnterior: string | null;
  orgaoEmissorAnterior: string | null;
}

export interface ReviewEnterpriseSection {
  enterpriseId: number;
  name: string;
  nrEmpreendimento: string | null;
  municipality: string | null;
  areaInformada: number | null;
  areaCalculada: number | null;
  situacaoEmpreendimento: string | null;
  requerenteNome: string | null;
  mapaUrl: string | null;
  mapaUrlCruzamento: string | null;
  shapefilePath: string | null;
  areaTotalHa: number | null;
  areaConstruidaM2: number | null;
  projecaoName: string | null;
}

export interface ReviewPropertyAreaItem {
  className: string;
  groupName: string;
  area: number;
}

export interface ReviewPropertyItem {
  propertyId: number;
  name: string | null;
  address: string | null;
  municipality: string | null;
  uf: string | null;
  totalArea: number | null;
  carCode: string | null;
  nirf: string | null;
  propertyType: string | null;
  ownerDocument: string | null;
  ownerName: string | null;
  mapaUrl: string | null;
  shapefilePath: string | null;
  situacao: string | null;
  areas: ReviewPropertyAreaItem[];
}

export interface ReviewActivityDocument {
  documentId: number;
  documentName: string | null;
  personId: number | null;
  personName: string | null;
  hasFile: boolean;
}

export interface ReviewActivityItem {
  activityTypeId: number;
  name: string;
  code: string | null;
  isPrimary: boolean;
  potencialPoluidor: string | null;
  porte: string | null;
  quantity: number | null;
  measurementUnit: string | null;
  occupiedArea: number | null;
  mapaUrl: string | null;
  shapefilePath: string | null;
  documents: ReviewActivityDocument[];
}

export interface ReviewRegularizationDocument {
  id: number;
  layerName: string;
  filePath: string;
  originalFileName: string;
}

export interface ReviewParticipantItem {
  personId: number;
  name: string | null;
  document: string | null;
  roleId: number;
  roleName: string | null;
}

export interface ReviewParticipantsSection {
  enterpriseParticipants: ReviewParticipantItem[];
  requestParticipants: ReviewParticipantItem[];
}

export interface ReviewDocumentItem {
  documentId: number;
  documentName: string | null;
  isRequired: boolean;
  personId: number | null;
  personName: string | null;
  uploadedArquivo: string | null;
  preloadedArquivo: string | null;
}

export interface ReviewDocumentsSection {
  processTypeName: string | null;
  processTypeDocuments: RequiredDocument[];
  activityDocuments: RequiredDocument[];
  documents: RequiredDocument[];
}

export interface ReviewResponse {
  processRequestId: number;
  numero: string | null;
  dataSubmissao: string | null;
  dataSolicitacao: string | null;
  dataFormalizacao: string | null;
  responsavelFormacaoNome: string | null;
  isFormalizado: boolean;
  situacaoId: number | null;
  situacaoNome: string | null;
  readyToSubmit: boolean;
  pendingItems: string[];
  licenseSection: ReviewLicenseSection;
  enterpriseSection: ReviewEnterpriseSection;
  properties: ReviewPropertyItem[];
  activities: ReviewActivityItem[];
  participants: ReviewParticipantsSection;
  documents: ReviewDocumentsSection;
  caracterizacao: EnterpriseCaracterizacaoDto | null;
  regularizationDocuments: ReviewRegularizationDocument[];
}

export interface SubmitResponse {
  message: string;
  numero: string;
}

export interface PendenciaItem {
  id: number;
  titulo: string | null;
  descricao: string | null;
  dataCriacao: string | null;
  dataFinalizacao: string | null;
  situacaoId: number | null;
  prazo: number | null;
  ordem: number | null;
}

export interface GetCurrentStateResponse {
  processRequestId: number;
  isEditable: boolean;
  licenseStep: {
    licenseTypeId: number;
    hasPreviousLicense: boolean;
    numeroLicencaAnterior: string | null;
    dataValidadeAnterior: string | null;
    orgaoEmissorAnterior: string | null;
  };
  enterpriseStep: {
    enterpriseId: number | null;
    enterpriseName: string | null;
    nrEmpreendimento: string | null;
  } | null;
}

function operationHeaders(operationId?: string | null) {
  return operationId ? { "X-Operation-Id": operationId } : undefined;
}

function extractOperationId(
  headers: Record<string, unknown>,
): string | undefined {
  return (headers as Record<string, string>)["x-operation-id"] ?? undefined;
}

export const processRequestService = {

  getLicenseTypes: () =>
    api.get<LicenseTypeOption[]>(`${BASE}/license-types`).then((r) => r.data),

  createLicenseStep: async (
    body: CreateLicenseStepBody,
    hasPreviousLicense = false,
  ): Promise<{ data: CreateLicenseStepResponse; operationId?: string }> => {
    const res = await api.post<CreateLicenseStepResponse>(
      `${BASE}/step/license`,
      body,
      { params: hasPreviousLicense ? { hasPreviousLicense: true } : undefined },
    );
    return {
      data: res.data,
      operationId: extractOperationId(res.headers as Record<string, unknown>),
    };
  },

  getEligibleEnterprises: (processRequestId: number, search?: string) =>
    api
      .get<EligibleEnterprise[]>(
        `${BASE}/${processRequestId}/eligible-enterprises`,
        {
          params: search ? { search } : undefined,
        },
      )
      .then((r) => r.data),

  getEligibleEnterprisesByLicenseType: (licenseTypeId: number, search?: string) =>
    api
      .get<EligibleEnterprise[]>(`${BASE}/eligible-enterprises`, {
        params: { licenseTypeId, ...(search ? { search } : {}) },
      })
      .then((r) => r.data),

  saveStep: (
    processRequestId: number,
    body: StepBody,
    operationId?: string | null,
    hasPreviousLicense = false,
  ) =>
    api
      .put<{ message: string }>(`${BASE}/${processRequestId}/step`, body, {
        headers: operationHeaders(operationId),
        params: hasPreviousLicense ? { hasPreviousLicense: true } : undefined,
      })
      .then((r) => r.data),

  getEnterpriseParticipants: (processRequestId: number) =>
    api
      .get<ParticipantsResponse>(
        `${BASE}/${processRequestId}/participants/enterprise`,
      )
      .then((r) => r.data),

  getParticipantRoles: () =>
    api.get<ParticipantRole[]>(`${BASE}/participants/roles`).then((r) => r.data),

  searchParticipant: (document: string) =>
    api
      .get<ParticipantSearchResult>(`${BASE}/participants/search`, {
        params: { document },
      })
      .then((r) => r.data),

  getRequiredDocuments: (processRequestId: number) =>
    api
      .get<DocumentsStepResponse>(`${BASE}/${processRequestId}/step/documents`)
      .then((r) => r.data),

  uploadDocument: (
    processRequestId: number,
    payload: {
      documentId: number;
      personId?: number | null;
      isRequired: boolean;
      file: File;
    },
    operationId?: string | null,
  ) => {
    const form = new FormData();
    form.append("documentId", String(payload.documentId));
    if (payload.personId !== null && payload.personId !== undefined)
      form.append("personId", String(payload.personId));
    form.append("isRequired", String(payload.isRequired));
    form.append("file", payload.file);

    return api
      .post<{ message: string }>(
        `${BASE}/${processRequestId}/step/documents`,
        form,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            ...operationHeaders(operationId),
          },
        },
      )
      .then((r) => r.data);
  },

  deleteDocument: (
    processRequestId: number,
    documentId: number,
    personId?: number | null,
  ) =>
    api
      .delete<{
        message: string;
      }>(`${BASE}/${processRequestId}/step/documents/${documentId}`, { params: personId !== null && personId !== undefined ? { personId } : undefined })
      .then((r) => r.data),

  getDocumentDownloadUrl: (
    processRequestId: number,
    documentId: number,
    personId?: number | null,
  ) =>
    api
      .get<{
        url: string;
      }>(`${BASE}/${processRequestId}/step/documents/${documentId}/download`, { params: personId !== null && personId !== undefined ? { personId } : undefined })
      .then((r) => r.data.url),

  getReview: (processRequestId: number) =>
    api
      .get<ReviewResponse>(`${BASE}/${processRequestId}/review`)
      .then((r) => r.data),

  submit: (processRequestId: number, operationId?: string | null) =>
    api
      .put<SubmitResponse>(`${BASE}/${processRequestId}/submit`, null, {
        headers: operationHeaders(operationId),
      })
      .then((r) => r.data),

  getCurrentState: (processRequestId: number) =>
    api.get<GetCurrentStateResponse>(`${BASE}/${processRequestId}/step`).then((r) => r.data),

  validateProcurador: (processRequestId: number, personId: number) =>
    api
      .get<{ isValid: boolean; message?: string }>(
        `${BASE}/${processRequestId}/participants/validate-procurador`,
        { params: { personId } },
      )
      .then((r) => r.data),

  listPendencias: (processRequestId: number) =>
    api
      .get<PendenciaItem[]>(`${BASE}/${processRequestId}/pendencias`)
      .then((r) => r.data),

} as const;
