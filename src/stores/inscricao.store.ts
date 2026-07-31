import { create } from "zustand";

export type StepKey =
  | "TIPO_LICENCA"
  | "EMPREENDIMENTO"
  | "PARTICIPANTES"
  | "DOCUMENTACAO"
  | "REVISAO";

export interface Participe {
  personId: number;
  roleId: number;
  name: string;
  document: string;
  roleName: string;
  fromEnterprise: boolean;
}

export interface LicencaAnteriorForm {
  possui: boolean;
  numeroLicenca: string;
  validade: string;
  orgaoEmissor: string;
}

export interface EnterpriseItem {
  id: number;
  name: string;
  isEligible: boolean;
  blockReason: string | null;
}

interface InscricaoState {
  processoId: number | null;
  operationId: string | null;
  currentStep: StepKey;
  tipoLicencaId: number | null;
  tipoLicencaNome: string;
  licencaAnterior: LicencaAnteriorForm;
  empreendimento: EnterpriseItem | null;
  participes: Participe[];
  isHydrated: boolean;
  setProcessoId: (id: number | null) => void;
  setOperationId: (id: string | null) => void;
  setStep: (step: StepKey) => void;
  setTipoLicenca: (id: number, nome: string) => void;
  setLicencaAnterior: (data: LicencaAnteriorForm) => void;
  setEmpreendimento: (emp: EnterpriseItem | null) => void;
  setParticipes: (list: Participe[]) => void;
  addParticipe: (p: Participe) => void;
  removeParticipe: (index: number) => void;
  resetDependentSteps: () => void;
  setHydrated: (v: boolean) => void;
  reset: () => void;
}

const INITIAL_LICENCA_ANTERIOR: LicencaAnteriorForm = {
  possui: false,
  numeroLicenca: '',
  validade: '',
  orgaoEmissor: '',
};

export const useInscricaoStore = create<InscricaoState>((set) => ({
  processoId: null,
  operationId: null,
  currentStep: "TIPO_LICENCA",

  tipoLicencaId: null,
  tipoLicencaNome: "",
  licencaAnterior: INITIAL_LICENCA_ANTERIOR,

  empreendimento: null,
  participes: [],
  isHydrated: false,

  setProcessoId: (id) => set({ processoId: id }),
  setOperationId: (id) => set({ operationId: id }),
  setStep: (step) => set({ currentStep: step }),
  setTipoLicenca: (id, nome) =>
    set({ tipoLicencaId: id, tipoLicencaNome: nome }),
  setLicencaAnterior: (data) => set({ licencaAnterior: data }),
  setEmpreendimento: (emp) => set({ empreendimento: emp }),
  setParticipes: (list) => set({ participes: list }),
  addParticipe: (p) => set((s) => ({ participes: [...s.participes, p] })),
  removeParticipe: (index) =>
    set((s) => ({ participes: s.participes.filter((_, i) => i !== index) })),
  resetDependentSteps: () => set({ empreendimento: null, participes: [] }),
  setHydrated: (v) => set({ isHydrated: v }),
  reset: () =>
    set({
      processoId: null,
      operationId: null,
      currentStep: "TIPO_LICENCA",
      tipoLicencaId: null,
      tipoLicencaNome: "",
      licencaAnterior: INITIAL_LICENCA_ANTERIOR,
      empreendimento: null,
      participes: [],
      isHydrated: false,
    }),
}));
