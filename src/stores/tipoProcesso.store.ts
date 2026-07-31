import { create } from 'zustand'
import type { TipoProcessoDetail, TipoProcessoDependency } from '@services/tipoProcesso.service'

export type TipoProcessoStep = 'DADOS_GERAIS' | 'DEPENDENCIAS' | 'DETERMINANTES'

export interface SelectedDoc {
  id: number
  name: string
  required: boolean
  isStudy: boolean
}

export interface SelectedDet {
  id: number
  title: string
  required: boolean
}

interface TipoProcessoState {
  currentStep: TipoProcessoStep

  acronym: string
  name: string
  categoryId: number | ''
  description: string
  workflowId: number | ''
  defaultDeadlineDays: number | ''
  complianceDeadlineDays: number | ''
  emailConfirmationDeadlineDays: number | ''
  validityPeriod: number | ''
  timeUnit: string
  pendingOfficesLimit: number | ''

  selectedDeps: TipoProcessoDependency[]
  selectedDocs: SelectedDoc[]
  selectedDets: SelectedDet[]

  setStep: (step: TipoProcessoStep) => void
  setAcronym: (v: string) => void
  setName: (v: string) => void
  setCategoryId: (v: number | '') => void
  setDescription: (v: string) => void
  setWorkflowId: (v: number | '') => void
  setDefaultDeadlineDays: (v: number | '') => void
  setComplianceDeadlineDays: (v: number | '') => void
  setEmailConfirmationDeadlineDays: (v: number | '') => void
  setValidityPeriod: (v: number | '') => void
  setTimeUnit: (v: string) => void
  setPendingOfficesLimit: (v: number | '') => void
  setSelectedDeps: (v: TipoProcessoDependency[]) => void
  setSelectedDocs: (v: SelectedDoc[]) => void
  setSelectedDets: (v: SelectedDet[]) => void
  loadFromItem: (item: TipoProcessoDetail) => void
  reset: () => void
}

const INITIAL = {
  currentStep: 'DADOS_GERAIS' as TipoProcessoStep,
  acronym: '',
  name: '',
  categoryId: '' as number | '',
  description: '',
  workflowId: '' as number | '',
  defaultDeadlineDays: '' as number | '',
  complianceDeadlineDays: '' as number | '',
  emailConfirmationDeadlineDays: '' as number | '',
  validityPeriod: '' as number | '',
  timeUnit: 'Dias',
  pendingOfficesLimit: '' as number | '',
  selectedDeps: [] as TipoProcessoDependency[],
  selectedDocs: [] as SelectedDoc[],
  selectedDets: [] as SelectedDet[],
}

export const useTipoProcessoStore = create<TipoProcessoState>((set) => ({
  ...INITIAL,

  setStep: (step) => set({ currentStep: step }),
  setAcronym: (v) => set({ acronym: v }),
  setName: (v) => set({ name: v }),
  setCategoryId: (v) => set({ categoryId: v }),
  setDescription: (v) => set({ description: v }),
  setWorkflowId: (v) => set({ workflowId: v }),
  setDefaultDeadlineDays: (v) => set({ defaultDeadlineDays: v }),
  setComplianceDeadlineDays: (v) => set({ complianceDeadlineDays: v }),
  setEmailConfirmationDeadlineDays: (v) => set({ emailConfirmationDeadlineDays: v }),
  setValidityPeriod: (v) => set({ validityPeriod: v }),
  setTimeUnit: (v) => set({ timeUnit: v }),
  setPendingOfficesLimit: (v) => set({ pendingOfficesLimit: v }),
  setSelectedDeps: (v) => set({ selectedDeps: v }),
  setSelectedDocs: (v) => set({ selectedDocs: v }),
  setSelectedDets: (v) => set({ selectedDets: v }),

  loadFromItem: (item) =>
    set({
      acronym: item.acronym ?? '',
      name: item.name,
      categoryId: item.categoryId,
      description: item.description ?? '',
      workflowId: item.workflowId ?? '',
      defaultDeadlineDays: item.defaultDeadlineDays ?? '',
      complianceDeadlineDays: item.complianceDeadlineDays ?? '',
      emailConfirmationDeadlineDays: item.emailConfirmationDeadlineDays ?? '',
      validityPeriod: item.validityPeriod ?? '',
      timeUnit: item.timeUnit ?? 'Dias',
      pendingOfficesLimit: item.pendingOfficesLimit ?? '',
      selectedDeps: item.dependencies,
      selectedDocs: item.documents.map((d) => ({ id: d.id, name: d.name, required: d.required, isStudy: d.isStudy })),
      selectedDets: item.determinants.map((d) => ({ id: d.id, title: d.title, required: d.required })),
    }),

  reset: () => set(INITIAL),
}))
