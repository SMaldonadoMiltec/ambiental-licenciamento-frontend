import { useFetch } from '@hooks/useFetch'
import { characterizationOptionsService, type CharacterizationOptions } from '@services/characterizationOptions.service'

const EMPTY: CharacterizationOptions = {
  combustiveis: [],
  tiposFonte: [],
  unidadesMedida: [],
  categoriasSaude: [],
  tiposCategoriasSaude: [],
  destinosCategoria: [],
  categoriasInfo: [],
  tiposCategoriasInfo: [],
  origens: [],
  tratamentos: [],
  destinosFinais: [],
  gruposComCaracterizacao: [],
  quadrosPorGrupo: [],
  secoes: [],
}

export function useCharacterizationOptions() {
  const { data, loading } = useFetch(characterizationOptionsService.getAll, {
    errorMessage: 'Erro ao carregar opções de caracterização.',
  })

  return { opcoes: data ?? EMPTY, loading }
}
