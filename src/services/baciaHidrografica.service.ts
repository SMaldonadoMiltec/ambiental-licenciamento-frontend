import { api } from '@services/api'

export interface BaciaHidrograficaItem {
  tipoHidrografia: string
  nome: string
}

export const getBaciasByEmpreendimento = async (idEmpreendimento: string | number): Promise<BaciaHidrograficaItem[]> => {
  const response = await api.get<{ data: BaciaHidrograficaItem[]; total: number }>(
    `/EnterpriseWizard/${idEmpreendimento}/bacias`,
  )
  return response.data.data
}
