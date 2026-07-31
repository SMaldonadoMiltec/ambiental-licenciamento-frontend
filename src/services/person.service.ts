import { api } from '@services/api'

export interface PersonResult {
  id: number
  name?: string
  companyName?: string
  cpf?: string
  cnpj?: string
  type?: number
  email?: string
  phone?: string
}

export const personService = {
  getByCpf: (cpf: string) =>
    api.get<PersonResult>(`/Person/cpf/${cpf}`).then((r) => r.data),

  getByCnpj: (cnpj: string) =>
    api.get<PersonResult>(`/Person/cnpj/${cnpj}`).then((r) => r.data),

  getById: (id: number) =>
    api.get<PersonResult>(`/Person/${id}`).then((r) => r.data),

  search: (q: string) =>
    api.get<PersonResult[]>(`/Person/search`, { params: { q } }).then((r) => r.data),

  getMe: () =>
    api.get<PersonResult>(`/Person/me`).then((r) => r.data),

  getRepresented: () =>
    api.get<PersonResult[]>(`/Person/me/represented`).then((r) => r.data),

  hasAttorneyRelation: (representativeId: number, representedId: number) =>
    api.get<boolean>(`/Person/${representativeId}/has-attorney-relation/${representedId}`).then((r) => r.data),
} as const
