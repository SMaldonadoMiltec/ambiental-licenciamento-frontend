import { create } from 'zustand'
import type { ActivityDetail } from '@interfaces/pages/atividade.interface'

export type AtividadeStep = 'DADOS_GERAIS' | 'PORTES' | 'TIPO_PROCESSO'

export interface SizeRow {
  _key: number
  enterpriseSizeId: number
  rangeStart: number | null
  rangeEnd: number | null
}

export interface RelatedItemRow {
  id: number
  name: string
  required: boolean
  isPreloaded: boolean
}

export interface ProcessTypeRow {
  _key: number
  processTypeId: number
  processTypeName: string
  documents: RelatedItemRow[]
  studyTypes: RelatedItemRow[]
  determinants: RelatedItemRow[]
}

interface OriginalPtItems {
  documents: RelatedItemRow[]
  studyTypes: RelatedItemRow[]
  determinants: RelatedItemRow[]
}

interface AtividadeState {
  currentStep: AtividadeStep

  name: string
  activityGroupId: number | ''
  measurementUnitId: number | ''
  pollutionPotentialId: number | ''
  shapeRequired: boolean
  geometryTypeId: number | ''
  code: string
  cnaeCode: string
  cnaeDescription: string

  sizes: SizeRow[]

  processTypeRows: ProcessTypeRow[]
  originalItemsByPtId: Record<number, OriginalPtItems>

  _nextKey: number

  genKey: () => number
  setStep: (step: AtividadeStep) => void
  setName: (v: string) => void
  setActivityGroupId: (v: number | '') => void
  setMeasurementUnitId: (v: number | '') => void
  setPollutionPotentialId: (v: number | '') => void
  setShapeRequired: (v: boolean) => void
  setGeometryTypeId: (v: number | '') => void
  setCode: (v: string) => void
  setCnaeCode: (v: string) => void
  setCnaeDescription: (v: string) => void
  setSizes: (v: SizeRow[] | ((prev: SizeRow[]) => SizeRow[])) => void
  setProcessTypeRows: (v: ProcessTypeRow[] | ((prev: ProcessTypeRow[]) => ProcessTypeRow[])) => void
  loadFromItem: (item: ActivityDetail) => void
  reset: () => void
}

const INITIAL = {
  currentStep: 'DADOS_GERAIS' as AtividadeStep,
  name: '',
  activityGroupId: '' as number | '',
  measurementUnitId: '' as number | '',
  pollutionPotentialId: '' as number | '',
  shapeRequired: false,
  geometryTypeId: '' as number | '',
  code: '',
  cnaeCode: '',
  cnaeDescription: '',
  sizes: [] as SizeRow[],
  processTypeRows: [] as ProcessTypeRow[],
  originalItemsByPtId: {} as Record<number, OriginalPtItems>,
  _nextKey: 0,
}

export const useAtividadeStore = create<AtividadeState>()((set, get) => ({
  ...INITIAL,

  genKey: () => {
    const key = get()._nextKey + 1
    set({ _nextKey: key })
    return key
  },

  setStep: (currentStep) => set({ currentStep }),
  setName: (name) => set({ name }),
  setActivityGroupId: (activityGroupId) => set({ activityGroupId }),
  setMeasurementUnitId: (measurementUnitId) => set({ measurementUnitId }),
  setPollutionPotentialId: (pollutionPotentialId) => set({ pollutionPotentialId }),
  setShapeRequired: (shapeRequired) => set({ shapeRequired }),
  setGeometryTypeId: (geometryTypeId) => set({ geometryTypeId }),
  setCode: (code) => set({ code }),
  setCnaeCode: (cnaeCode) => set({ cnaeCode }),
  setCnaeDescription: (cnaeDescription) => set({ cnaeDescription }),
  setSizes: (v) => set((s) => ({ sizes: typeof v === 'function' ? v(s.sizes) : v })),
  setProcessTypeRows: (v) =>
    set((s) => ({ processTypeRows: typeof v === 'function' ? v(s.processTypeRows) : v })),

  loadFromItem: (item) => {
    let key = 0
    const nextKey = () => ++key

    const processTypeRows = item.processTypes.map((pt, ptIndex) => ({
      _key: nextKey(),
      processTypeId: pt.processTypeId,
      processTypeName: pt.processTypeName,
      documents: item.documents
        .filter((d) => !d.isStudy && (d.activityProcessTypeId === pt.id || (d.activityProcessTypeId === null && ptIndex === 0)))
        .map((d) => ({
          id: d.documentId,
          name: d.name,
          required: d.isRequired,
          isPreloaded: d.isPreloaded,
        })),
      studyTypes: item.documents
        .filter((d) => d.isStudy && (d.activityProcessTypeId === pt.id || (d.activityProcessTypeId === null && ptIndex === 0)))
        .map((d) => ({
          id: d.documentId,
          name: d.name,
          required: d.isRequired,
          isPreloaded: d.isPreloaded,
        })),
      determinants: item.determinants
        .filter((d) => d.activityProcessTypeId === pt.id || (d.activityProcessTypeId === null && ptIndex === 0))
        .map((d) => ({
          id: d.determinantId,
          name: d.description,
          required: false,
          isPreloaded: d.isPreloaded,
        })),
    }))

    const originalItemsByPtId: Record<number, OriginalPtItems> = {}
    processTypeRows.forEach((row) => {
      if (row.processTypeId > 0) {
        originalItemsByPtId[row.processTypeId] = {
          documents: row.documents,
          studyTypes: row.studyTypes,
          determinants: row.determinants,
        }
      }
    })

    set({
      currentStep: 'DADOS_GERAIS',
      name: item.name,
      activityGroupId: item.activityGroupId,
      measurementUnitId: item.measurementUnitId,
      pollutionPotentialId: item.pollutionPotentialId,
      shapeRequired: item.shapeRequired,
      geometryTypeId: item.geometryTypeId,
      code: item.code ?? '',
      cnaeCode: item.cnaeCode ?? '',
      cnaeDescription: item.cnaeDescription ?? '',
      sizes: item.sizes.map((s) => ({
        _key: nextKey(),
        enterpriseSizeId: s.enterpriseSizeId,
        rangeStart: s.rangeStart,
        rangeEnd: s.rangeEnd,
      })),
      processTypeRows,
      originalItemsByPtId,
      _nextKey: key,
    })
  },

  reset: () => set({ ...INITIAL }),
}))
