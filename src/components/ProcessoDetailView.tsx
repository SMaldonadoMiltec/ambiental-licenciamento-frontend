import { useState, useEffect, startTransition } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
  Map as MapIcon,
  Eye,
  Download,
  Loader2,
} from 'lucide-react'
import { toast } from 'react-toastify'
import {
  processRequestService,
  type ReviewResponse,
  type ReviewActivityDocument,
  type RequiredDocument,
  type PendenciaItem,
} from '@services/processRequest.service'
import { api } from '@services/api'
import { enterpriseService } from '@services/enterprise.service'
import { SituacaoBadge } from '@components/SituacaoBadge'
import { useCharacterizationOptions } from '@hooks/useCharacterizationOptions'
import type { EnterpriseBlockchainDto, EnterpriseCaracterizacaoDto } from '@interfaces/pages/enterprise.interface'
import { ConsultasGeoStep } from '@components/ConsultasGeoStep'
import { tramitarService, type TramitacaoHistorico } from '@services/tramitar.service'
import { getApiError } from '@utils/error'
import { formatDate } from '@utils/format'
import { TramitacaoHistoricoList } from '@components/TramitacaoHistoricoList'
import { downloadCarShapefile } from '@utils/carShape'
import { BlockchainRecordsTable } from '@components/BlockchainRecordsTable'

function toActivityDoc(d: RequiredDocument): ReviewActivityDocument {
  return {
    documentId: d.documentId,
    documentName: d.documentName,
    personId: d.personId,
    personName: d.personName,
    hasFile: !!(d.uploadedArquivo || d.preloadedArquivo),
  }
}

function Field({ label, value }: { label: string; value?: string | number | null }) {
  const display = value === null || value === undefined || value === '' ? '—' : String(value)
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm text-gray-800">{display}</p>
    </div>
  )
}


function CollapsibleSection({
  title,
  badge,
  defaultOpen = true,
  expandSignal,
  children,
}: {
  title: string
  badge?: number | string
  defaultOpen?: boolean
  expandSignal?: { open: boolean }
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  useEffect(() => {
    if (expandSignal !== undefined) startTransition(() => setOpen(expandSignal.open))
  }, [expandSignal])

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="text-sm font-semibold text-gray-700">
          {title}{badge !== undefined ? ` (${badge})` : ''}
        </span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && <div className="px-6 py-5">{children}</div>}
    </div>
  )
}

function SubSection({
  title,
  defaultOpen = true,
  expandSignal,
  children,
}: {
  title: string
  defaultOpen?: boolean
  expandSignal?: { open: boolean }
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  useEffect(() => {
    if (expandSignal !== undefined) startTransition(() => setOpen(expandSignal.open))
  }, [expandSignal])

  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{title}</span>
        {open ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
      </button>
      {open && <div className="px-4 py-4">{children}</div>}
    </div>
  )
}

function EmptyState({ message = 'Não há informações cadastradas para esta seção.' }: { message?: string }) {
  return <p className="text-sm text-gray-400 italic">{message}</p>
}

function MapButton({ url, label = 'Ver Mapa' }: { url: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.open(url, '_blank')}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      <MapIcon className="w-3.5 h-3.5" />
      {label}
    </button>
  )
}

function ShapeButton({ apiPath, filename }: { apiPath: string; filename: string }) {
  const [loading, setLoading] = useState(false)
  async function handleDownload() {
    setLoading(true)
    try {
      const response = await api.get(apiPath, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Erro ao baixar o shapefile.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={loading}
      title="Baixar shapefile"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      Shape
    </button>
  )
}

function CarShapeButton({ propertyId, carCode, situacao }: { propertyId: number; carCode: string; situacao?: string | null }) {
  const [loading, setLoading] = useState(false)
  async function handleDownload() {
    setLoading(true)
    try {
      await downloadCarShapefile(propertyId, carCode, situacao)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao gerar o shapefile CAR.'))
    } finally {
      setLoading(false)
    }
  }
  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={loading}
      title="Baixar shapefile CAR"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      Shape CAR
    </button>
  )
}

function formatResposta(value: string | null | undefined): string {
  if (!value) return '—'
  if (value === 'True') return 'Sim'
  if (value === 'False') return 'Não'
  return value
}

function CaracterizacaoView({ car }: { car: EnterpriseCaracterizacaoDto | null }) {
  const { opcoes } = useCharacterizationOptions()

  if (!car) return <EmptyState />

  const resolve = (list: { id: number; nome: string }[], id?: number | null) =>
    id ? (list.find((o) => o.id === id)?.nome ?? String(id)) : '—'

  const labelMap: Record<number, string> = {}
  for (const secao of opcoes?.secoes ?? []) {
    for (const q of secao.questoes) labelMap[q.id] = q.label
  }

  const respostaEntries = Object.entries(car.respostas ?? {})
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => ({ id: Number(k), label: labelMap[Number(k)] ?? `Questão ${k}`, value: v! }))

  const combustiveis = car.combustiveis ?? []
  const residuos = car.residuos ?? []

  if (respostaEntries.length === 0 && combustiveis.length === 0 && residuos.length === 0)
    return <EmptyState message="Nenhuma informação de caracterização preenchida." />

  return (
    <div className="space-y-4">
      {respostaEntries.length > 0 && (
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Dados Gerais</p>
          </div>
          <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {respostaEntries.map(({ id, label, value }) => (
              <Field key={id} label={label} value={formatResposta(value)} />
            ))}
          </div>
        </div>
      )}
      {combustiveis.length > 0 && (
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Combustíveis ({combustiveis.length})
            </p>
          </div>
          <div className="px-4 py-3 space-y-2">
            {combustiveis.map((c, i) => (
              <div key={i} className="border border-gray-100 rounded-lg px-3 py-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                <Field label="Combustível" value={resolve(opcoes.combustiveis, c.combustivelId)} />
                <Field label="Equipamento Consumidor" value={c.equipamentoConsumidor} />
                <Field label="Quantidade" value={c.quantidade} />
                <Field label="Unidade de Medida" value={resolve(opcoes.unidadesMedida, c.unidadeMedidaId)} />
                <Field label="Tipo de Fonte" value={resolve(opcoes.tiposFonte, c.tipoFonteId)} />
              </div>
            ))}
          </div>
        </div>
      )}
      {residuos.length > 0 && (
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Resíduos ({residuos.length})
            </p>
          </div>
          <div className="px-4 py-3 space-y-2">
            {residuos.map((r, i) => (
              <div key={i} className="border border-gray-100 rounded-lg px-3 py-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                <Field label="Quantidade" value={r.quantidade} />
                <Field label="Quantidade Diária" value={r.quantidadeDiaria} />
                <Field label="Componentes" value={r.nmComponentes} />
                <Field label="Destino Categoria" value={resolve(opcoes.destinosCategoria, r.destinoCategoriaResiduoId)} />
                <Field label="Tipo Categoria Saúde" value={resolve(opcoes.tiposCategoriasSaude, r.tipoCategoriaSaudeResiduoId)} />
                <Field label="Origem" value={resolve(opcoes.origens, r.origemResiduoId)} />
                <Field label="Destino Final" value={resolve(opcoes.destinosFinais, r.destinoFinalResiduoId)} />
                <Field label="Tratamento" value={resolve(opcoes.tratamentos, r.tratamentoResiduoId)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function DocActions({
  doc,
  onAction,
  loadingKey,
  docKey,
}: {
  doc: ReviewActivityDocument
  onAction: (documentId: number, personId: number | null) => void
  loadingKey: string | null
  docKey: string
}) {
  if (!doc.hasFile) return null
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onAction(doc.documentId, doc.personId)}
        disabled={loadingKey === docKey}
        title="Visualizar documento"
        className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50"
      >
        {loadingKey === docKey ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Eye className="w-3.5 h-3.5" />
        )}
      </button>
      <button
        onClick={() => onAction(doc.documentId, doc.personId)}
        disabled={loadingKey === docKey}
        title="Baixar documento"
        className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
      >
        <Download className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

function DocRow({
  doc,
  onAction,
  loadingKey,
}: {
  doc: RequiredDocument
  onAction: (documentId: number, personId: number | null) => void
  loadingKey: string | null
}) {
  const actDoc = toActivityDoc(doc)
  const key = `${doc.documentId}-${doc.personId ?? 'null'}`
  return (
    <div className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
      <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
      <div className="flex flex-col flex-1 min-w-0">
        <span className="text-sm text-gray-700 truncate">{doc.documentName ?? '—'}</span>
        {doc.uploadedArquivo && (
          <span className="text-xs text-gray-400 font-mono truncate" title={doc.uploadedArquivo}>{doc.uploadedArquivo}</span>
        )}
      </div>
      <span
        className={`text-xs px-1.5 py-0.5 rounded font-medium shrink-0 ${
          doc.isRequired ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'
        }`}
      >
        {doc.isRequired ? 'Obrigatório' : 'Opcional'}
      </span>
      <DocActions doc={actDoc} onAction={onAction} loadingKey={loadingKey} docKey={key} />
    </div>
  )
}



export function ProcessoDetailView({
  review,
  processoId,
  backRoute,
  showFormalizacao = false,
}: {
  review: ReviewResponse
  processoId: number
  backRoute: string
  showFormalizacao?: boolean
}) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'informacoes' | 'documentos' | 'notificacoes' | 'tramitacoes' | 'blockchain'>('informacoes')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [tramitacoes, setTramitacoes] = useState<TramitacaoHistorico[]>([])
  const [loadingTramitacoes, setLoadingTramitacoes] = useState(true)
  const [pendencias, setPendencias] = useState<PendenciaItem[]>([])
  const [loadingPendencias, setLoadingPendencias] = useState(true)
  const [blockchain, setBlockchain] = useState<EnterpriseBlockchainDto[]>([])
  const [loadingBlockchain, setLoadingBlockchain] = useState(true)
  const [expandSignal, setExpandSignal] = useState<{ open: boolean } | undefined>(undefined)

  useEffect(() => {
    tramitarService.getTramitacoes(processoId)
      .then(setTramitacoes)
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar histórico de tramitações.')))
      .finally(() => setLoadingTramitacoes(false))

    processRequestService.listPendencias(processoId)
      .then(setPendencias)
      .catch(() => {})
      .finally(() => setLoadingPendencias(false))
  }, [processoId])

  useEffect(() => {
    const enterpriseId = review.enterpriseSection?.enterpriseId
    if (!enterpriseId) { setLoadingBlockchain(false); return }
    enterpriseService.getBlockchain(enterpriseId)
      .then(setBlockchain)
      .catch(() => {})
      .finally(() => setLoadingBlockchain(false))
  }, [review.enterpriseSection?.enterpriseId])

  async function handleDocAction(documentId: number, personId: number | null) {
    setActionLoading(`${documentId}-${personId ?? 'null'}`)
    try {
      const url = await processRequestService.getDocumentDownloadUrl(processoId, documentId, personId)
      window.open(url, '_blank')
    } catch {
      toast.error('Erro ao obter o link do documento.')
    } finally {
      setActionLoading(null)
    }
  }

  const { licenseSection, enterpriseSection, properties, activities, participants } = review

  const ptDocs = review.documents?.processTypeDocuments ?? []
  const actDocs = review.documents?.activityDocuments ?? []

  const allDocs = (() => {
    const combined = [...ptDocs, ...actDocs]
    const map = new Map<string, RequiredDocument>()
    for (const doc of combined) {
      const key = `${doc.documentId}-${doc.personId ?? 'null'}`
      const existing = map.get(key)
      if (!existing || (!existing.uploadedArquivo && !existing.preloadedArquivo)) {
        map.set(key, doc)
      }
    }
    return Array.from(map.values())
  })()

  const allParticipants = [
    ...(participants?.enterpriseParticipants ?? []),
    ...(participants?.requestParticipants ?? []),
  ]

  const regularizationDocs = review.regularizationDocuments ?? []

  const participantDocMap = new Map<number, RequiredDocument[]>()
  for (const p of allParticipants) {
    participantDocMap.set(p.personId, allDocs.filter((d) => d.personId === p.personId))
  }

  const actDocsNoPerson = actDocs.filter((d) => d.personId === null)
  const actDocIdSet = new Set(actDocsNoPerson.map((d) => d.documentId))
  const ptDocsNoPerson = ptDocs.filter((d) => d.personId === null && !actDocIdSet.has(d.documentId))

  const referenteGroups = (() => {
    const map = new Map<number, { refName: string | null; docs: RequiredDocument[] }>()
    const ungrouped: RequiredDocument[] = []
    for (const d of ptDocsNoPerson) {
      if (d.documentoReferenteId !== null) {
        const g = map.get(d.documentoReferenteId)
        if (g) g.docs.push(d)
        else map.set(d.documentoReferenteId, { refName: d.documentoReferenteName, docs: [d] })
      } else {
        ungrouped.push(d)
      }
    }
    return { groups: Array.from(map.entries()).map(([id, v]) => ({ id, ...v })), ungrouped }
  })()

  const activityDocGroups = (() => {
    const map = new Map<number, { typeName: string | null; docs: RequiredDocument[] }>()
    for (const d of actDocsNoPerson) {
      if (d.activityTypeId !== null) {
        const g = map.get(d.activityTypeId)
        if (g) g.docs.push(d)
        else map.set(d.activityTypeId, { typeName: d.activityTypeName, docs: [d] })
      }
    }
    return Array.from(map.entries()).map(([id, v]) => ({ id, ...v }))
  })()

  const totalDocs = allDocs.length + regularizationDocs.length

  const TABS = [
    { key: 'informacoes' as const, label: 'Informações' },
    { key: 'documentos' as const, label: 'Documentos', badge: !loadingTramitacoes ? totalDocs : undefined },
    { key: 'notificacoes' as const, label: 'Notificações', badge: !loadingPendencias ? pendencias.length : undefined },
    { key: 'tramitacoes' as const, label: 'Tramitações', badge: !loadingTramitacoes ? tramitacoes.length : undefined },
    { key: 'blockchain' as const, label: 'Blockchain', badge: !loadingBlockchain ? blockchain.length : undefined },
  ]

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">

      {/* Voltar + Expandir/Recolher */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(backRoute)}
          className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />Voltar
        </button>
        {(tab === 'informacoes' || tab === 'documentos') && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setExpandSignal({ open: true })} className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors">Expandir Todos</button>
            <button type="button" onClick={() => setExpandSignal({ open: false })} className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors">Recolher Todos</button>
          </div>
        )}
      </div>

      <div className="space-y-4">

        {/* Card de identidade + abas */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

          {/* Topo cinza */}
          <div className="px-6 py-2.5 bg-gray-50 border-b border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Visualizar Processo</p>
          </div>

          {/* Linha de identidade */}
          <div className="px-6 py-4 flex items-center justify-between border-b border-gray-200 border-l-[3px] border-l-blue-600">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-base font-bold text-gray-800">
                  {licenseSection.licenseTypeName ?? 'Processo Administrativo'}
                </p>
                <p className="text-xs text-gray-400">{review.numero ?? 'Sem número'}</p>
              </div>
            </div>
            <SituacaoBadge situacaoNome={review.situacaoNome} />
          </div>

          {/* Tira de abas */}
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`shrink-0 px-6 py-3 text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  tab === t.key
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t.label}
                {t.badge !== undefined && t.badge > 0 && (
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                      tab === t.key ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Informações: CollapsibleSections soltos ───────────────────────── */}
        {tab === 'informacoes' && (
          <>
            <CollapsibleSection title="Dados do Processo" expandSignal={expandSignal}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Field label="Número do Processo" value={review.numero} />
                <Field label="Situação" value={review.situacaoNome} />
                <Field label="Data da Solicitação" value={formatDate(review.dataSolicitacao)} />
                <Field label="Tipo de Licença" value={licenseSection.licenseTypeName} />
                {showFormalizacao && (
                  <>
                    <Field label="Data da Formalização" value={formatDate(review.dataFormalizacao)} />
                    <Field label="Responsável pela Formalização" value={review.responsavelFormacaoNome} />
                  </>
                )}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title={`Partícipes (${allParticipants.length})`} expandSignal={expandSignal}>
              {allParticipants.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="space-y-2">
                  {allParticipants.map((p) => (
                    <div key={`${p.personId}-${p.roleId}`} className="flex items-center gap-3 flex-wrap px-4 py-3 border border-gray-100 rounded-lg">
                      <span className="text-sm font-semibold text-gray-800">{p.name ?? '—'}</span>
                      {p.document && <span className="text-xs font-mono text-gray-500">{p.document}</span>}
                      {p.roleName && <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">{p.roleName}</span>}
                    </div>
                  ))}
                </div>
              )}
            </CollapsibleSection>

            {enterpriseSection && (
              <CollapsibleSection title="Empreendimento" expandSignal={expandSignal}>
                {(enterpriseSection.mapaUrl || enterpriseSection.shapefilePath) && (
                  <div className="mb-5 flex items-center gap-2">
                    {enterpriseSection.mapaUrl && <MapButton url={enterpriseSection.mapaUrl} label="Ver Mapa" />}
                    {enterpriseSection.shapefilePath && (
                      <ShapeButton apiPath={`/file/${enterpriseSection.shapefilePath}`} filename={`shape_empreendimento_${enterpriseSection.enterpriseId}.zip`} />
                    )}
                  </div>
                )}
                <div className="space-y-4">
                  <SubSection title={`Imóvel (${properties.length})`} expandSignal={expandSignal}>
                    {properties.length === 0 ? <EmptyState /> : (
                      <div className="space-y-4">
                        {properties.map((p) => {
                          const isRural = p.propertyType === 'Rural'
                          return (
                            <div key={p.propertyId} className="border border-gray-100 rounded-lg overflow-hidden">
                              <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-800">{p.name ?? '—'}</span>
                                {p.propertyType && <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">{p.propertyType}</span>}
                                <div className="ml-auto flex items-center gap-2">
                                  {isRural && <CarShapeButton propertyId={p.propertyId} carCode={p.carCode ?? ''} situacao={p.situacao} />}
                                  {!isRural && p.shapefilePath && <ShapeButton apiPath={`/file/${p.shapefilePath}`} filename={`shape_imovel_${p.propertyId}.zip`} />}
                                </div>
                              </div>
                              <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                <Field label="Município" value={p.municipality} />
                                <Field label="Área Total (ha)" value={p.totalArea !== null ? p.totalArea?.toLocaleString('pt-BR') : null} />
                                {isRural ? (
                                  <>
                                    <Field label="Código CAR" value={p.carCode} />
                                    <Field label="Situação" value={p.situacao} />
                                    <Field label="NIRF" value={p.nirf} />
                                  </>
                                ) : (
                                  <>
                                    <Field label="Nome do Proprietário" value={p.ownerName} />
                                    <Field label="Doc. do Proprietário" value={p.ownerDocument} />
                                  </>
                                )}
                              </div>
                              {isRural && p.areas && p.areas.length > 0 && (
                                <div className="border-t border-gray-100">
                                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tabela de Áreas</p>
                                  </div>
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-xs">
                                      <thead>
                                        <tr className="bg-gray-50 border-b border-gray-100">
                                          <th className="text-left px-4 py-2 font-semibold text-gray-500">Grupo</th>
                                          <th className="text-left px-4 py-2 font-semibold text-gray-500">Classe</th>
                                          <th className="text-right px-4 py-2 font-semibold text-gray-500">Área (ha)</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {p.areas.map((a, i) => (
                                          <tr key={i} className="border-b border-gray-50 last:border-0">
                                            <td className="px-4 py-2 text-gray-600">{a.groupName}</td>
                                            <td className="px-4 py-2 text-gray-800">{a.className}</td>
                                            <td className="px-4 py-2 text-right text-gray-800 font-mono">
                                              {a.area.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </SubSection>

                  <SubSection title="Dados Gerais" expandSignal={expandSignal}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Field label="Nome" value={enterpriseSection.name} />
                      <Field label="Nº do Empreendimento" value={enterpriseSection.nrEmpreendimento} />
                      <Field label="Situação" value={enterpriseSection.situacaoEmpreendimento} />
                      <Field label="Requerente" value={enterpriseSection.requerenteNome} />
                      <Field label="Município" value={enterpriseSection.municipality} />
                      <Field label="Área Informada (ha)" value={enterpriseSection.areaInformada?.toLocaleString('pt-BR') ?? null} />
                      <Field label="Área Total (ha)" value={enterpriseSection.areaTotalHa?.toLocaleString('pt-BR') ?? null} />
                      <Field label="Sistema de Referência" value={enterpriseSection.projecaoName} />
                    </div>
                  </SubSection>

                  <SubSection title={`Atividades (${activities.length})`} expandSignal={expandSignal}>
                    {activities.length === 0 ? <EmptyState /> : (
                      <div className="space-y-2">
                        {activities.map((a) => (
                          <div key={a.activityTypeId} className="flex items-center gap-2 flex-wrap px-4 py-3 border border-gray-100 rounded-lg">
                            {a.isPrimary && <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full">Primária</span>}
                            <span className="text-sm font-medium text-gray-800">{a.name}</span>
                            {a.porte && <span className="text-xs text-gray-500">· {a.porte}</span>}
                            {a.potencialPoluidor && <span className="text-xs text-gray-500">· {a.potencialPoluidor}</span>}
                            {a.shapefilePath && (
                              <div className="ml-auto">
                                <ShapeButton apiPath={`/file/${a.shapefilePath}`} filename={`shape_atividade_${a.activityTypeId}.zip`} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </SubSection>

                  <SubSection title="Consultas GEO" expandSignal={expandSignal}>
                    <ConsultasGeoStep enterpriseId={enterpriseSection.enterpriseId} mapaUrlCruzamento={enterpriseSection.mapaUrlCruzamento} readOnly />
                    {regularizationDocs.length > 0 && (
                      <div className="mt-3 border border-gray-100 rounded-lg overflow-hidden">
                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Documentos de Regularização ({regularizationDocs.length})</p>
                        </div>
                        <div className="px-4 py-3 space-y-1.5">
                          {regularizationDocs.map((d) => (
                            <div key={d.id} className="flex items-center gap-2 border border-gray-100 rounded-lg px-3 py-2">
                              <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                              <div className="flex-1 min-w-0">
                                <span className="text-sm text-gray-700">{d.layerName || '—'}</span>
                                {d.originalFileName && <span className="block text-xs text-gray-400 truncate">{d.originalFileName}</span>}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button onClick={async () => { setActionLoading(`reg-${d.id}`); try { const url = await enterpriseService.getRegularizationDocumentDownloadUrl(enterpriseSection.enterpriseId, d.id); window.open(url, '_blank') } catch { toast.error('Erro ao obter o link do documento.') } finally { setActionLoading(null) } }} disabled={actionLoading === `reg-${d.id}`} title="Visualizar documento" className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50">
                                  {actionLoading === `reg-${d.id}` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                                <button onClick={async () => { setActionLoading(`reg-dl-${d.id}`); try { const url = await enterpriseService.getRegularizationDocumentDownloadUrl(enterpriseSection.enterpriseId, d.id); window.open(url, '_blank') } catch { toast.error('Erro ao obter o link do documento.') } finally { setActionLoading(null) } }} disabled={actionLoading === `reg-dl-${d.id}`} title="Baixar documento" className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50">
                                  {actionLoading === `reg-dl-${d.id}` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </SubSection>

                  <SubSection title="Caracterização" defaultOpen={false} expandSignal={expandSignal}>
                    <CaracterizacaoView car={review.caracterizacao} />
                  </SubSection>
                </div>
              </CollapsibleSection>
            )}
          </>
        )}

        {/* ── Documentos: CollapsibleSections soltos ───────────────────────── */}
        {tab === 'documentos' && (
          <>
            <CollapsibleSection title={`Partícipes (${allParticipants.length})`} expandSignal={expandSignal}>
              {allParticipants.length === 0 ? <EmptyState /> : (
                <div className="space-y-3">
                  {allParticipants.map((p) => {
                    const docs = participantDocMap.get(p.personId) ?? []
                    return (
                      <div key={`${p.personId}-${p.roleId}`} className="border border-gray-100 rounded-lg overflow-hidden">
                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-800">{p.name ?? '—'}</span>
                          {p.document && <span className="text-xs font-mono text-gray-500">{p.document}</span>}
                          {p.roleName && <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">{p.roleName}</span>}
                        </div>
                        {docs.length > 0 ? (
                          <div className="px-4 py-2">
                            {docs.map((doc) => <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} onAction={handleDocAction} loadingKey={actionLoading} />)}
                          </div>
                        ) : (
                          <div className="px-4 py-3"><p className="text-xs text-gray-400 italic">Nenhum documento vinculado.</p></div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CollapsibleSection>

            <CollapsibleSection title="Tipo de Processo Solicitado" expandSignal={expandSignal}>
              {ptDocsNoPerson.length === 0 ? <EmptyState /> : (
                <div className="space-y-3">
                  {referenteGroups.groups.map((g) => (
                    <div key={g.id} className="border border-gray-100 rounded-lg overflow-hidden">
                      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{g.refName ?? `Referência ${g.id}`}</p>
                      </div>
                      <div className="px-4 py-2">
                        {g.docs.map((doc) => <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} onAction={handleDocAction} loadingKey={actionLoading} />)}
                      </div>
                    </div>
                  ))}
                  {referenteGroups.ungrouped.length > 0 && (
                    <div className="border border-gray-100 rounded-lg overflow-hidden">
                      {referenteGroups.groups.length > 0 && (
                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Outros</p>
                        </div>
                      )}
                      <div className="px-4 py-2">
                        {referenteGroups.ungrouped.map((doc) => <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} onAction={handleDocAction} loadingKey={actionLoading} />)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CollapsibleSection>

            <CollapsibleSection title="Atividades" expandSignal={expandSignal}>
              {activityDocGroups.length === 0 ? <EmptyState /> : (
                <div className="space-y-3">
                  {activityDocGroups.map((g) => (
                    <div key={g.id} className="border border-gray-100 rounded-lg overflow-hidden">
                      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{g.typeName ?? `Atividade ${g.id}`}</p>
                      </div>
                      <div className="px-4 py-2">
                        {g.docs.map((doc) => <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} onAction={handleDocAction} loadingKey={actionLoading} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CollapsibleSection>
          </>
        )}

        {/* ── Notificações: único card branco ──────────────────────────────── */}
        {tab === 'notificacoes' && (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
            <p className="text-sm font-semibold text-gray-700 mb-4">Notificações</p>
            {loadingPendencias ? (
              <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /> Carregando...</div>
            ) : pendencias.length === 0 ? (
              <EmptyState message="Nenhuma notificação registrada." />
            ) : (
              <div className="space-y-3">
                {pendencias.map((p) => (
                  <div key={p.id} className="border border-gray-100 rounded-lg p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <p className="text-sm font-semibold text-gray-800">{p.titulo ?? '—'}</p>
                      {p.situacaoId === 1
                        ? <span className="shrink-0 px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700">Concluída</span>
                        : <span className="shrink-0 px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700">Pendente</span>
                      }
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mb-2">
                      <span>Criado em: {formatDate(p.dataCriacao)}</span>
                      {p.dataFinalizacao && <span>Concluído em: {formatDate(p.dataFinalizacao)}</span>}
                      {p.prazo !== null && <span>Prazo: {p.prazo} {p.prazo === 1 ? 'mês' : 'meses'}</span>}
                    </div>
                    {p.descricao && <p className="text-xs text-gray-600 whitespace-pre-line leading-relaxed">{p.descricao}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Tramitações: único card branco ───────────────────────────────── */}
        {tab === 'tramitacoes' && (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
            <p className="text-sm font-semibold text-gray-700 mb-4">Tramitações</p>
            <TramitacaoHistoricoList tramitacoes={tramitacoes} loading={loadingTramitacoes} />
          </div>
        )}

        {/* ── Blockchain: único card branco ─────────────────────────────────── */}
        {tab === 'blockchain' && (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
            <p className="text-sm font-semibold text-gray-700 mb-4">Registros Blockchain</p>
            {loadingBlockchain ? (
              <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /> Carregando...</div>
            ) : (
              <BlockchainRecordsTable records={blockchain} />
            )}
          </div>
        )}

      </div>
    </div>
  )
}
