import { create } from 'zustand'
import type {
  EnterpriseStep1Input,
  EnterpriseStep2Input,
  EnterpriseStep3Input,
  EnterpriseStep4Input,
  EnterpriseStep5Input,
} from '@interfaces/pages/enterprise.interface'

export type EnterpriseStepKey =
  | 'IMOVEL'
  | 'DADOS_GERAIS'
  | 'ATIVIDADES'
  | 'CONSULTAS_GEO'
  | 'CARACTERIZACAO'

const defaultStep1 = (): EnterpriseStep1Input => ({ properties: [] })
const defaultStep2 = (): EnterpriseStep2Input => ({
  name: '',
  situacaoEmpreendimentoId: undefined,
  nrEmpregados: undefined,
  horarioInicio: '',
  horarioFim: '',
  prazoImplantacaoMeses: undefined,
  areaConstruidaM2: undefined,
  projecaoId: undefined,
  shapefilePath: '',
  areaTotalHa: undefined,
  participants: [],
})
const defaultStep3 = (): EnterpriseStep3Input => ({ activities: [] })
const defaultStep4 = (): EnterpriseStep4Input => ({ regularizationDocuments: [] })
const defaultStep5 = (): EnterpriseStep5Input => ({
  caracterizacao: {
    respostas: {},
    combustiveis: [],
    residuos: [],
  },
})

interface EmpreendimentoState {
  enterpriseId: number | null
  currentStep: EnterpriseStepKey
  step1: EnterpriseStep1Input
  step2: EnterpriseStep2Input
  step3: EnterpriseStep3Input
  step4: EnterpriseStep4Input
  step5: EnterpriseStep5Input
  mapaUrlCruzamento: string | null

  setEnterpriseId: (id: number | null) => void
  setStep: (step: EnterpriseStepKey) => void
  setStep1: (data: EnterpriseStep1Input) => void
  setStep2: (data: EnterpriseStep2Input) => void
  setStep3: (data: EnterpriseStep3Input) => void
  setStep4: (data: EnterpriseStep4Input) => void
  setStep5: (data: EnterpriseStep5Input) => void
  setMapaUrlCruzamento: (url: string | null) => void
  reset: () => void
}

const INITIAL_STATE = {
  enterpriseId: null,
  currentStep: 'IMOVEL' as EnterpriseStepKey,
  step1: defaultStep1(),
  step2: defaultStep2(),
  step3: defaultStep3(),
  step4: defaultStep4(),
  step5: defaultStep5(),
  mapaUrlCruzamento: null,
}

export const useEmpreendimentoStore = create<EmpreendimentoState>((set) => ({
  ...INITIAL_STATE,

  setEnterpriseId: (id) => set({ enterpriseId: id }),
  setStep: (step) => set({ currentStep: step }),
  setStep1: (data) => set({ step1: data }),
  setStep2: (data) => set({ step2: data }),
  setStep3: (data) => set({ step3: data }),
  setStep4: (data) => set({ step4: data }),
  setStep5: (data) => set({ step5: data }),
  setMapaUrlCruzamento: (url) => set({ mapaUrlCruzamento: url }),
  reset: () => set(INITIAL_STATE),
}))
