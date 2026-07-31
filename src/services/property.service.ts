import { api } from '@services/api'

export interface CartorioImovelItem {
  id?: number
  tipoCartorio?: number
  nomeCartorio?: string
  municipioId?: number
  municipioNome?: string
  matricula?: string
  livro?: string
  folha?: string
}

export interface PropertyResult {
  id: number
  name?: string
  kind?: number
  municipality?: string
  municipalityName?: string
  uf?: string
  totalArea?: number
  isActive?: boolean
  ownerName?: string
  ownerDocument?: string
  carCode?: string
  carStatus?: string
  address?: string
  street?: string
  number?: string
  cep?: string
  complement?: string
  accessRoute?: string
  municipalRegistration?: string
  registryOfficeName?: string
  registryOfficeType?: number
  registryBook?: string
  registryPage?: string
  comarcaId?: number
  comarcaNome?: string
  cartorios?: CartorioImovelItem[]
  referenceSystem?: string
  referenceSystemId?: number
  shapefilePath?: string
  municipalityId?: number
  stateId?: number
  mapaUrl?: string
  areas?: Array<{ className: string; groupName: string; area: number }>
}

export interface PropertyOptionItem {
  id: number
  name: string
  acronym?: string
  codigo?: string
}

export interface PropertyKindOption {
  id: number
  name: string
  supportsCarSearch: boolean
}

export interface PropertyOptions {
  states: PropertyOptionItem[]
  projections: PropertyOptionItem[]
  propertyKinds: PropertyKindOption[]
  registryOfficeTypes: PropertyOptionItem[]
}

export interface MunicipalityItem {
  id: number
  name: string
  ibgeCode?: string
}

export interface CarConsultResult {
  id: number
  name?: string
  kind: number
  municipality?: string
  carCode?: string
  situation?: string
  totalArea?: number
  isRegular: boolean
  areas: Array<{ label: string; value: number; subsection?: string }>
}

export interface PropertyCreateInput {
  kind: number
  name: string
  municipality?: string
  uf?: string
  carCode?: string
  carStatus?: string
  totalArea?: number
  nirf?: string
  ccirIncra?: string
  address?: string
  street?: string
  number?: string
  cep?: string
  complement?: string
  accessRoute?: string
  municipalRegistration?: string
  registryOfficeName?: string
  registryOfficeType?: number
  registryBook?: string
  registryPage?: string
  comarcaId?: number
  cartorios?: CartorioImovelItem[]
  referenceSystem?: string
  referenceSystemId?: number
  shapefilePath?: string
  municipalityId?: number
  stateId?: number
}

export const propertyService = {
  search: (q: string, kind?: number) =>
    api.get<PropertyResult[]>('/Property/search', { params: { q, kind } }).then((r) => r.data),
  searchByCar: (q: string) =>
    api.get<PropertyResult[]>('/Property/search-car', { params: { q } }).then((r) => r.data),
  consultCar: (codigo: string) =>
    api.get<CarConsultResult>('/Property/consult-car', { params: { codigo } }).then((r) => r.data),
  getOptions: () =>
    api.get<PropertyOptions>('/Property/options').then((r) => r.data),
  getMunicipalities: (stateId: number) =>
    api.get<MunicipalityItem[]>('/Property/municipalities', { params: { stateId } }).then((r) => r.data),
  getById: (id: number) =>
    api.get<PropertyResult>('/Property/' + id).then((r) => r.data),
  create: (data: PropertyCreateInput) =>
    api.post<PropertyResult>('/Property', data).then((r) => r.data),
  update: (id: number, data: PropertyCreateInput) =>
    api.put<PropertyResult>('/Property/' + id, data).then((r) => r.data),
  delete: (id: number) =>
    api.delete<{ message: string }>('/Property/' + id).then((r) => r.data),
  getMyProperties: (kind?: number) =>
    api.get<PropertyResult[]>('/Property/mine', { params: kind ? { kind } : undefined }).then((r) => r.data),
} as const
