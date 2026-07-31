import { useEffect, useRef, useState } from 'react'
import { Loader2, RefreshCw, Map } from 'lucide-react'
import { toast } from 'react-toastify'
import { ambientalGeoService } from '@services/ambientalGeo.service'
import { getBaciasByEmpreendimento } from '@services/baciaHidrografica.service'
import { enterpriseService } from '@services/enterprise.service'
import { DocumentUploadSection, type RegularizationDocument } from './DocumentUploadSection'

interface ConsultasData {
  unidades_conservacao_icmbio: Array<{ nome: string; grupo: string; area_sobreposicao: string; situacao: string | null }>
  unidades_conservacao_estaduais: Array<{ nome: string; grupo: string; area_sobreposicao: string; situacao: string | null }>
  zonas_amortecimento: Array<{ nome: string; area_sobreposicao: string; situacao: string | null }>
  unidades_conservacao_municipais: Array<{ nome: string; grupo: string; area_sobreposicao: string; situacao: string | null }>
  embargos_estaduais: Array<{ area_sobreposicao: string; data_embargo: string; situacao: string | null }>
  terras_indigenas: Array<{ nome: string; area_sobreposicao: string; situacao: string | null }>
  desmatamento_prodes_1988_2007: Array<{ data_deteccao: string; area_sobreposicao: string; situacao: string | null }>
  desmatamento_prodes_2008_2023: Array<{ data_deteccao: string; area_sobreposicao: string; situacao: string | null }>
  zoneamento_ecologico: Array<{ subclasse: string; numero_subclasse: string; area_sobreposicao: string; situacao: string | null }>
  bacias_hidrograficas: Array<{ nome: string }>
  sub_bacias: Array<{ nome: string }>
}

const emptyData = (): ConsultasData => ({
  unidades_conservacao_icmbio: [],
  unidades_conservacao_estaduais: [],
  zonas_amortecimento: [],
  unidades_conservacao_municipais: [],
  embargos_estaduais: [],
  terras_indigenas: [],
  desmatamento_prodes_1988_2007: [],
  desmatamento_prodes_2008_2023: [],
  zoneamento_ecologico: [],
  bacias_hidrograficas: [],
  sub_bacias: [],
})

interface Props {
  enterpriseId: string | number | null | undefined
  mapaUrlCruzamento?: string | null
  readOnly?: boolean
}

function TSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="bg-gray-50 px-4 py-2 border border-gray-300">
        <h4 className="text-sm font-semibold text-gray-900 text-center">{title}</h4>
      </div>
      {children}
    </div>
  )
}

function TEmpty({ cols }: { cols: number }) {
  return (
    <tr className="bg-gray-50">
      <td colSpan={cols} className="px-3 py-3 text-sm text-gray-600 text-center">Nada encontrado</td>
    </tr>
  )
}

export function ConsultasGeoStep({ enterpriseId, mapaUrlCruzamento, readOnly }: Props) {
  const [data, setData] = useState<ConsultasData>(emptyData())
  const [loading, setLoading] = useState(false)
  const [documents, setDocuments] = useState<RegularizationDocument[]>([])
  const loadedForRef = useRef<string | number | null>(null)

  const load = async (id: string | number) => {
    if (loadedForRef.current === id) return
    loadedForRef.current = id
    setLoading(true)
    setData(emptyData())
    try {
      const cruzamento = await ambientalGeoService.getCruzamento(Number(id))

      const unidadesICMBio = ambientalGeoService.extractUnidadesConservacaoICMBio(cruzamento)
      const unidadesEstaduais = ambientalGeoService.extractUnidadesConservacaoEstaduais(cruzamento)
      const unidadesMunicipais = ambientalGeoService.extractUnidadesConservacaoMunicipais(cruzamento)
      const zonasAmortecimento = ambientalGeoService.extractZonasAmortecimento(cruzamento)
      const embargosEstaduais = ambientalGeoService.extractEmbargosEstaduais(cruzamento)
      const terrasIndigenas = ambientalGeoService.extractTerrasIndigenas(cruzamento)
      const prodes1988a2007 = ambientalGeoService.extractProdes1988a2007(cruzamento)
      const prodes2008a2023 = ambientalGeoService.extractProdes2008a2023(cruzamento)
      const zoneamento = ambientalGeoService.extractZoneamentoEcologico(cruzamento)

      setData((prev) => ({
        ...prev,
        unidades_conservacao_icmbio: unidadesICMBio,
        unidades_conservacao_estaduais: unidadesEstaduais,
        unidades_conservacao_municipais: unidadesMunicipais,
        zonas_amortecimento: zonasAmortecimento,
        embargos_estaduais: embargosEstaduais,
        terras_indigenas: terrasIndigenas,
        desmatamento_prodes_1988_2007: prodes1988a2007,
        desmatamento_prodes_2008_2023: prodes2008a2023,
        zoneamento_ecologico: zoneamento,
      }))

      if (cruzamento.length > 0) toast.success('Dados de cruzamento ambiental carregados com sucesso')
    } catch {
      toast.error('Erro ao carregar dados de cruzamento ambiental')
      loadedForRef.current = null
    }

    try {
      const baciaData = await getBaciasByEmpreendimento(id)
      const baciasRO = baciaData.filter((i) => i.tipoHidrografia === 'BACIAS_RO').map((i) => ({ nome: i.nome }))
      const unidadesGestao = baciaData.filter((i) => i.tipoHidrografia === 'UNIDADE_HIDROGRAFICA_DE_GESTAO').map((i) => ({ nome: i.nome }))
      setData((prev) => ({ ...prev, bacias_hidrograficas: baciasRO, sub_bacias: unidadesGestao }))
    } catch {
      // bacia API pode não estar disponível, não bloquear
    }

    try {
      const docs = await enterpriseService.listRegularizationDocuments(Number(id))
      setDocuments(docs.map(d => ({
        id: d.id,
        layerType: d.layerType || 0,
        layerName: d.layerName || '',
        filePath: d.filePath || '',
        originalFileName: d.originalFileName || '',
        fileSize: d.fileSize || 0,
        uploadDate: d.uploadDate
      })))
    } catch {
      // Documentos podem não existir ainda
    } finally {
      setLoading(false)
    }
  }

  const handleAddDocument = async (layerType: number, file: File) => {
    if (!enterpriseId) return
    const newDoc = await enterpriseService.addRegularizationDocument(Number(enterpriseId), layerType, file)
    setDocuments(prev => [...prev, {
      id: newDoc.id,
      layerType: newDoc.layerType || 0,
      layerName: newDoc.layerName || '',
      filePath: newDoc.filePath || '',
      originalFileName: newDoc.originalFileName || '',
      fileSize: newDoc.fileSize || 0,
      uploadDate: newDoc.uploadDate
    }])
  }

  const handleRemoveDocument = async (documentId: number) => {
    if (!enterpriseId) return
    await enterpriseService.removeRegularizationDocument(Number(enterpriseId), documentId)
    setDocuments(prev => prev.filter(d => d.id !== documentId))
  }

  useEffect(() => {
    if (enterpriseId) load(enterpriseId)
  }, [enterpriseId])

  const handleReload = () => {
    if (!enterpriseId) return
    loadedForRef.current = null
    load(enterpriseId)
  }

  if (!enterpriseId) {
    return (
      <div className="py-8 text-center text-sm text-gray-500">
        Salve o empreendimento primeiro para visualizar as consultas geoespaciais.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => mapaUrlCruzamento && window.open(mapaUrlCruzamento, '_blank')}
          disabled={!mapaUrlCruzamento}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-sm border rounded-lg transition-colors ${mapaUrlCruzamento ? 'border-blue-300 text-blue-700 hover:bg-blue-50' : 'border-gray-200 text-gray-300 cursor-not-allowed'}`}
        >
          <Map className="w-4 h-4" />
          Visualizar Mapa
        </button>
        {!readOnly && (
          <button
            type="button"
            onClick={handleReload}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Atualizar
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-10 text-gray-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
          Carregando dados de cruzamento...
        </div>
      )}

      {!loading && (
        <div className="space-y-4">
          {/* UC ICMBio */}
          <TSection title="Unidades de Conservação ICMBio">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Nome</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Grupo</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.unidades_conservacao_icmbio.length === 0 ? <TEmpty cols={4} /> : data.unidades_conservacao_icmbio.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.nome}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.grupo}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* UC Estaduais */}
          <TSection title="Unidades de Conservação Estaduais">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Nome</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Grupo</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.unidades_conservacao_estaduais.length === 0 ? <TEmpty cols={4} /> : data.unidades_conservacao_estaduais.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.nome}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.grupo}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* UC Municipais */}
          <TSection title="Unidades de Conservação Municipais">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Nome</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Grupo</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.unidades_conservacao_municipais.length === 0 ? <TEmpty cols={4} /> : data.unidades_conservacao_municipais.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.nome}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.grupo}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* Zonas de Amortecimento */}
          <TSection title="Zonas de Amortecimento">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Nome</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.zonas_amortecimento.length === 0 ? <TEmpty cols={3} /> : data.zonas_amortecimento.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.nome}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* Embargo Estadual */}
          <TSection title="Embargo Estadual">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Data do Embargo</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.embargos_estaduais.length === 0 ? <TEmpty cols={3} /> : data.embargos_estaduais.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.data_embargo}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* Terras Indígenas */}
          <TSection title="Terras Indígenas">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Nome</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.terras_indigenas.length === 0 ? <TEmpty cols={3} /> : data.terras_indigenas.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.nome}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* PRODES 1988-2007 */}
          <TSection title="Desmatamento PRODES 1988-2007">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Data de Detecção</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.desmatamento_prodes_1988_2007.length === 0 ? <TEmpty cols={3} /> : data.desmatamento_prodes_1988_2007.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.data_deteccao}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* PRODES 2008-2023 */}
          <TSection title="Desmatamento PRODES 2008-2023">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Data de Detecção</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.desmatamento_prodes_2008_2023.length === 0 ? <TEmpty cols={3} /> : data.desmatamento_prodes_2008_2023.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.data_deteccao}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* ZEE */}
          <TSection title="Zoneamento Ecológico Econômico">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Subclasse</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Número da Subclasse</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-left text-xs font-medium text-gray-700">Área de Sobreposição</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Situação</th>
                </tr>
              </thead>
              <tbody>
                {data.zoneamento_ecologico.length === 0 ? <TEmpty cols={4} /> : data.zoneamento_ecologico.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.subclasse}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.numero_subclasse}</td>
                    <td className="border-r border-gray-300 px-3 py-3 text-sm text-gray-900">{row.area_sobreposicao}</td>
                    <td className="px-3 py-3 text-sm text-gray-900">{row.situacao ?? '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* Bacias Hidrográficas */}
          <TSection title="Bacias Hidrográficas">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Nome</th>
                </tr>
              </thead>
              <tbody>
                {data.bacias_hidrograficas.length === 0 ? <TEmpty cols={1} /> : data.bacias_hidrograficas.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="px-3 py-3 text-sm text-gray-900">{row.nome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* Sub-Bacias */}
          <TSection title="Unidades Hidrográficas de Gestão">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-white border-b border-gray-300">
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Nome</th>
                </tr>
              </thead>
              <tbody>
                {data.sub_bacias.length === 0 ? <TEmpty cols={1} /> : data.sub_bacias.map((row, i) => (
                  <tr key={i} className="bg-gray-50 border-t border-gray-300">
                    <td className="px-3 py-3 text-sm text-gray-900">{row.nome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TSection>

          {/* Documentos de Regularização */}
          {!readOnly && (
            <DocumentUploadSection
              documents={documents}
              onAdd={handleAddDocument}
              onRemove={handleRemoveDocument}
              loading={loading}
            />
          )}
        </div>
      )}
    </div>
  )
}
