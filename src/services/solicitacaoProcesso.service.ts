import { api } from "@services/api";
import type { PagedResult } from "@interfaces/pagination.interface";

export const STATUS_DOCUMENTO = {
  ENTREGUE: 'Entregue',
  RECUSADO: 'Recusado',
  ACEITO: 'Aceito',
} as const;
export type StatusDocumento = (typeof STATUS_DOCUMENTO)[keyof typeof STATUS_DOCUMENTO];

export interface SituacaoLicenciamento {
  id: number;
  nome: string;
}

export interface SolicitacaoProcessoItem {
  id: number;
  requerente: string;
  identificacaoEmpreendimento: string;
  numeroProcesso: string | null;
  situacaoId: number | null;
  situacaoNome: string;
  statusPreProcesso: number | null;
  podeExcluir: boolean;
}

export interface SolicitacaoProcessoSearchRequest {
  search?: string;
  situacaoId?: number;
  page?: number;
  pageSize?: number;
}

export interface SubmitProcessoResult {
  id: number;
  numeroProcesso: string;
  situacaoNome: string;
}

export interface PreProcessoItem {
  id: number;
  numeroProcesso: string | null;
  requerente: string;
  atividadePrimaria: string;
  situacaoId: number | null;
  situacaoNome: string;
  dataSolicitacao: string | null;
}

export interface DocumentoFormalizacao {
  id: number;
  documentId: number;
  nomeDocumento: string | null;
  obrigatorio: boolean;
  situacaoId: number;
  situacaoNome: string;
  cdMinio: string | null;
  arquivo: string | null;
  motivoRecusa: string | null;
  pessoaId: number | null;
  allowedExtensions: string[];
}

export interface GrupoDocumentoFormalizacao {
  tipoGrupo: 'participe' | 'atividade' | 'geral';
  nomeParticipe: string | null;
  numeroDocumentoParticipe: string | null;
  papelParticipe: string | null;
  nomeAtividade: string | null;
  potencialPoluidor: string | null;
  documentos: DocumentoFormalizacao[];
}

export interface FormalizacaoData {
  numeroProcesso: string | null;
  requerente: string;
  dataSolicitacao: string | null;
  nrEmpreendimento: string;
  nomeEmpreendimento: string;
  atividadesRealizadas: string[];
  gruposDocumento: GrupoDocumentoFormalizacao[];
}

export interface CentroInformacaoItem {
  id: number;
  nome: string;
  sigla: string | null;
  parentId: number | null;
}

const BASE = "/LicenseProcess";

export const solicitacaoProcessoService = {
  search: (params: SolicitacaoProcessoSearchRequest) =>
    api
      .get<PagedResult<SolicitacaoProcessoItem>>(`${BASE}/search`, { params })
      .then((res) => res.data),

  listSituacoes: () =>
    api
      .get<SituacaoLicenciamento[]>(`${BASE}/situacoes`)
      .then((res) => res.data),

  list: (params?: SolicitacaoProcessoSearchRequest) =>
    api
      .get<SolicitacaoProcessoItem[]>(BASE, { params })
      .then((res) => res.data),

  submit: (id: number) =>
    api
      .post<SubmitProcessoResult>(`${BASE}/${id}/submit`)
      .then((res) => res.data),

  getById: (id: number) =>
    api.get<SolicitacaoProcessoItem>(`${BASE}/${id}`).then((res) => res.data),

  deleteSolicitacao: (id: number) =>
    api.delete(`${BASE}/${id}/solicitacao`).then((res) => res.data),

  searchPreProcessos: (params: SolicitacaoProcessoSearchRequest) =>
    api
      .get<PagedResult<PreProcessoItem>>(`${BASE}/pre-processos`, { params })
      .then((res) => res.data),

  getFormalizacao: (processRequestId: number) =>
    api
      .get<FormalizacaoData>(`${BASE}/pre-processos/${processRequestId}/formalizacao`)
      .then((res) => res.data),

  aceitarDocumento: (processRequestId: number, documentId: number) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/documentos/${documentId}/aceitar`),

  recusarDocumento: (processRequestId: number, documentId: number, motivoRecusa: string) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/documentos/${documentId}/recusar`, { motivoRecusa }),

  aceitarTodosDocumentos: (processRequestId: number) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/documentos/aceitar-todos`),

  recusarTodosDocumentos: (processRequestId: number, items: { id: number; motivoRecusa: string }[]) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/documentos/recusar-todos`, items),

  formalizarPreProcesso: (processRequestId: number, data: { centroInformacaoId: number; observacaoGeral?: string }) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/formalizar`, data),

  recusarPreProcesso: (processRequestId: number) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/recusar`),

  listCentrosInformacao: (processRequestId: number) =>
    api
      .get<CentroInformacaoItem[]>(`${BASE}/pre-processos/${processRequestId}/centros-informacao`)
      .then((res) => res.data),

  getDocumentDownloadUrl: (processRequestId: number, documentId: number, pessoaId?: number | null) =>
    api
      .get<{ url: string }>(`/process-request/${processRequestId}/step/documents/${documentId}/download`, {
        params: pessoaId !== null ? { personId: pessoaId } : undefined,
      })
      .then((res) => res.data.url),

  getRetificacao: (processRequestId: number) =>
    api
      .get<FormalizacaoData>(`${BASE}/pre-processos/${processRequestId}/retificacao`)
      .then((res) => res.data),

  uploadDocumentoRetificacao: (
    processRequestId: number,
    documentId: number,
    personId: number | null,
    isRequired: boolean,
    file: File,
  ) => {
    const form = new FormData();
    form.append('documentId', String(documentId));
    if (personId !== null) form.append('personId', String(personId));
    form.append('isRequired', String(isRequired));
    form.append('file', file);
    return api.post(`/process-request/${processRequestId}/step/documents`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  salvarProgressoRetificacao: (processRequestId: number) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/retificacao/salvar-progresso`),

  submeterRetificacao: (processRequestId: number) =>
    api.post(`${BASE}/pre-processos/${processRequestId}/retificacao/submeter`),
} as const;
