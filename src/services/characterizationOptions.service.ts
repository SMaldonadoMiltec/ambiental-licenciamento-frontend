import { api } from '@services/api'

export interface OptionItem {
  id: number
  nome: string
}

export interface ParentOptionItem {
  id: number
  nome: string
  parentId: number
}

export interface SectionInfo {
  id: number
  nome: string
  ordem: number
}

export interface SectionGroup {
  grupoAtividadeId: number
  quadros: SectionInfo[]
}

export type QuestionType =
  | 'radio'
  | 'number'
  | 'text'
  | 'textarea'
  | 'checkbox'
  | 'table_combustivel'
  | 'table_residuo'

export interface QuestionStructure {
  id: number
  label: string
  tipo: QuestionType
  ordem: number
  obrigatorio: boolean
  paiId?: number
  valorPai?: string
  casasDecimais?: number
  ajuda?: string
  grupoLabel?: string
}

export interface SectionStructure {
  id: number
  nome: string
  ordem: number
  questoes: QuestionStructure[]
}

export interface CharacterizationOptions {
  combustiveis: OptionItem[]
  tiposFonte: OptionItem[]
  unidadesMedida: OptionItem[]
  categoriasSaude: OptionItem[]
  tiposCategoriasSaude: ParentOptionItem[]
  destinosCategoria: ParentOptionItem[]
  categoriasInfo: OptionItem[]
  tiposCategoriasInfo: OptionItem[]
  origens: ParentOptionItem[]
  tratamentos: ParentOptionItem[]
  destinosFinais: ParentOptionItem[]
  gruposComCaracterizacao: number[]
  quadrosPorGrupo: SectionGroup[]
  secoes: SectionStructure[]
}

export const characterizationOptionsService = {
  getAll: (): Promise<CharacterizationOptions> =>
    api.get('/caracterizacao-opcoes').then((r) => r.data),
}
