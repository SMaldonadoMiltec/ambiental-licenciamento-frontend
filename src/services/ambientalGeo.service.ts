import { api } from '@services/api'

export interface CruzamentoData {
  gid: number
  idEmpreendimento: number
  geometry?: string
  ativo: boolean
  tipo: string
  idCar: string | null
  carAreaImovel: string | null
  areaImovelLicenciamento: string | null
  areaConflito: number | null
  porcentagemAreaConflito: string | null
  areaConflitoAUC: number
  porcentagemAreaConflitoAUC: number
  projecao: string | null
  impeditivoLicenciamento: string | null
  idImovel: string | null
  dataEmbargo: string | null
  grupoUC: string | null
  dominioDescUC: string | null
  embargo: boolean
  uc: boolean
  zonaAmor: boolean
  indigena: boolean
  prodes: boolean
  zee: boolean
  anoInicial: number | null
  anoFinal: number | null
  dataImagem: string | null
  nomeAreaDesmatamentoProdes: string | null
  subClasse: string | null
  classe: string | null
  ano: number | null
}

class AmbientalGeoService {
  async getCruzamento(codigoEmpreendimento: number, retornarGeometria = false): Promise<CruzamentoData[]> {
    try {
      const response = await api.get<{ data: CruzamentoData[]; total: number }>(
        `/enterprisewizard/${codigoEmpreendimento}/cruzamento`,
        {
          params: { retornar_geometria: retornarGeometria, _t: Date.now() },
          headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', Pragma: 'no-cache', Expires: '0' },
        },
      )
      return response.data.data
    } catch (error) {
      const axiosError = error as { response?: { status?: number } }
      if (axiosError.response?.status === 404) return []
      throw error
    }
  }

  private fixEncoding(text: string): string {
    return text
  }

  private formatAreaValue(area: number | null | undefined): string {
    if (area === null || area === undefined || area === 0) return '---'
    return area.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ha'
  }

  private formatValue(key: string, value: unknown): string {
    if (value === null || value === undefined) return 'Vazio'
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não'
    if (typeof value === 'number' && !Number.isInteger(value))
      return value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
    if (typeof value === 'number') return value.toLocaleString('pt-BR')
    if (key.toLowerCase().includes('data') && typeof value === 'string') {
      try {
        const date = new Date(value)
        if (!isNaN(date.getTime())) return date.toLocaleDateString('pt-BR')
      } catch { /* empty */ }
    }
    if (typeof value === 'string' && value.trim() === '') return 'Vazio'
    return String(value)
  }

  extractUnidadesConservacaoICMBio(data: CruzamentoData[]): Array<{ nome: string; grupo: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { nome: string; grupo: string; areaHa: number; situacao: string | null }>()
    data.forEach((item) => {
      if (item.uc === true && item.dominioDescUC?.toLowerCase() === 'federal') {
        const nome = item.tipo ? this.fixEncoding(item.tipo) : 'Sem Nome'
        const areaHa = item.areaConflitoAUC || item.areaConflito || 0
        const existing = map.get(nome)
        if (!existing || areaHa > existing.areaHa)
          map.set(nome, { nome, grupo: item.grupoUC === null ? '---' : this.fixEncoding(item.grupoUC), areaHa, situacao: item.impeditivoLicenciamento })
      }
    })
    return Array.from(map.values()).map((u) => ({ nome: u.nome, grupo: u.grupo, area_sobreposicao: this.formatAreaValue(u.areaHa || null), situacao: u.situacao }))
  }

  extractUnidadesConservacaoEstaduais(data: CruzamentoData[]): Array<{ nome: string; grupo: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { nome: string; grupo: string; areaHa: number; situacao: string | null }>()
    data.forEach((item) => {
      if (item.uc === true && item.dominioDescUC?.toLowerCase() === 'estadual') {
        const nome = item.tipo ? this.fixEncoding(item.tipo) : 'Sem Nome'
        const areaHa = item.areaConflitoAUC || item.areaConflito || 0
        const existing = map.get(nome)
        if (!existing || areaHa > existing.areaHa)
          map.set(nome, { nome, grupo: item.grupoUC === null ? '---' : this.fixEncoding(item.grupoUC || '---'), areaHa, situacao: item.impeditivoLicenciamento })
      }
    })
    return Array.from(map.values()).map((u) => ({ nome: u.nome, grupo: u.grupo, area_sobreposicao: this.formatAreaValue(u.areaHa || null), situacao: u.situacao }))
  }

  extractUnidadesConservacaoMunicipais(data: CruzamentoData[]): Array<{ nome: string; grupo: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { nome: string; grupo: string; areaHa: number; situacao: string | null }>()
    data.forEach((item) => {
      if (item.uc === true && item.dominioDescUC?.toLowerCase() === 'municipal') {
        const nome = item.tipo ? this.fixEncoding(item.tipo) : 'Sem Nome'
        const areaHa = item.areaConflitoAUC || item.areaConflito || 0
        const existing = map.get(nome)
        if (!existing || areaHa > existing.areaHa)
          map.set(nome, { nome, grupo: item.grupoUC === null ? '---' : this.fixEncoding(item.grupoUC || '---'), areaHa, situacao: item.impeditivoLicenciamento })
      }
    })
    return Array.from(map.values()).map((u) => ({ nome: u.nome, grupo: u.grupo, area_sobreposicao: this.formatAreaValue(u.areaHa || null), situacao: u.situacao }))
  }

  extractZonasAmortecimento(data: CruzamentoData[]): Array<{ nome: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { nome: string; areaHa: number; situacao: string | null }>()
    data.forEach((item) => {
      if (item.zonaAmor === true) {
        const nome = item.tipo === null ? '---' : item.tipo
        const areaHa = item.areaConflito || 0
        const existing = map.get(nome)
        if (!existing || areaHa > existing.areaHa) map.set(nome, { nome, areaHa, situacao: item.impeditivoLicenciamento })
      }
    })
    return Array.from(map.values()).map((z) => ({ nome: z.nome, area_sobreposicao: this.formatAreaValue(z.areaHa || null), situacao: z.situacao }))
  }

  extractEmbargosEstaduais(data: CruzamentoData[]): Array<{ area_sobreposicao: string; data_embargo: string; situacao: string | null }> {
    const map = new Map<string, { dataEmbargo: string; areaHa: number; situacao: string | null }>()
    data.forEach((item) => {
      if (item.embargo === true) {
        const key = item.dataEmbargo || 'sem-data'
        const areaHa = item.areaConflito || 0
        const existing = map.get(key)
        if (!existing || areaHa > existing.areaHa)
          map.set(key, { dataEmbargo: item.dataEmbargo ? this.formatValue('dataEmbargo', item.dataEmbargo) : '---', areaHa, situacao: item.impeditivoLicenciamento })
      }
    })
    return Array.from(map.values()).map((e) => ({ area_sobreposicao: this.formatAreaValue(e.areaHa || null), data_embargo: e.dataEmbargo, situacao: e.situacao }))
  }

  extractTerrasIndigenas(data: CruzamentoData[]): Array<{ nome: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { nome: string; areaHa: number; situacao: string | null }>()
    data.forEach((item) => {
      if (item.indigena === true) {
        const nome = item.tipo === null ? '---' : item.tipo
        const areaHa = item.areaConflito || 0
        const existing = map.get(nome)
        if (!existing || areaHa > existing.areaHa) map.set(nome, { nome, areaHa, situacao: item.impeditivoLicenciamento })
      }
    })
    return Array.from(map.values()).map((t) => ({ nome: t.nome, area_sobreposicao: this.formatAreaValue(t.areaHa || null), situacao: t.situacao }))
  }

  extractProdes1988a2007(data: CruzamentoData[]): Array<{ data_deteccao: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { dataDeteccao: string; areaHa: number; situacao: string | null }>()
    data.filter((item) => item.prodes === true && item.anoInicial === 1988 && item.anoFinal === 2007).forEach((item) => {
      const key = item.dataImagem || 'sem-data'
      const areaHa = item.areaConflito || 0
      const existing = map.get(key)
      if (!existing || areaHa > existing.areaHa)
        map.set(key, { dataDeteccao: item.dataImagem ? this.formatValue('dataImagem', item.dataImagem) : '---', areaHa, situacao: item.impeditivoLicenciamento })
    })
    return Array.from(map.values()).map((p) => ({ area_sobreposicao: this.formatAreaValue(p.areaHa || null), data_deteccao: p.dataDeteccao, situacao: p.situacao }))
  }

  extractProdes2008a2023(data: CruzamentoData[]): Array<{ data_deteccao: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { dataDeteccao: string; areaHa: number; situacao: string | null }>()
    data.filter((item) => item.prodes === true && item.anoInicial === 2008 && item.anoFinal === 2023).forEach((item) => {
      const key = item.dataImagem || 'sem-data'
      const areaHa = item.areaConflito || 0
      const existing = map.get(key)
      if (!existing || areaHa > existing.areaHa)
        map.set(key, { dataDeteccao: item.dataImagem ? this.formatValue('dataImagem', item.dataImagem) : '---', areaHa, situacao: item.impeditivoLicenciamento })
    })
    return Array.from(map.values()).map((p) => ({ area_sobreposicao: this.formatAreaValue(p.areaHa || null), data_deteccao: p.dataDeteccao, situacao: p.situacao }))
  }

  extractZoneamentoEcologico(data: CruzamentoData[]): Array<{ subclasse: string; numero_subclasse: string; area_sobreposicao: string; situacao: string | null }> {
    const map = new Map<string, { subclasse: string; numero_subclasse: string; areaHa: number; situacao: string | null }>()
    data.filter((item) => item.zee === true).forEach((item) => {
      const sub = item.subClasse || '---'
      const cls = item.classe || '---'
      const key = `${sub}|${cls}`
      const areaHa = item.areaConflito || 0
      const existing = map.get(key)
      if (!existing || areaHa > existing.areaHa) map.set(key, { subclasse: sub, numero_subclasse: cls, areaHa, situacao: item.impeditivoLicenciamento })
    })
    return Array.from(map.values()).map((z) => ({ area_sobreposicao: this.formatAreaValue(z.areaHa || null), subclasse: z.subclasse, numero_subclasse: z.numero_subclasse, situacao: z.situacao }))
  }
}

export const ambientalGeoService = new AmbientalGeoService()
