import { useState, useEffect, useCallback, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  ArrowLeft,
  Check,
  X,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Loader2,
  Eye,
  ExternalLink,
} from 'lucide-react'
import {
  solicitacaoProcessoService,
  STATUS_DOCUMENTO,
  type FormalizacaoData,
  type DocumentoFormalizacao,
  type GrupoDocumentoFormalizacao,
  type CentroInformacaoItem,
} from '@services/solicitacaoProcesso.service'
import {
  contarDocumentosPorSituacao,
  canFormalizarProcesso,
  validarRecusarTodos,
  getDocsParaRecusar,
} from '@business/solicitacaoProcesso/formalizacao.business'
import { ROUTES } from '@constants/routes'
import { ConfirmModal } from '@components/ConfirmModal'
import { getApiError } from '@utils/error'
import { formatDate } from '@utils/format'

function situacaoBadge(situacaoNome: string) {
  if (situacaoNome === STATUS_DOCUMENTO.ACEITO)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-800 border border-green-300">
        <CheckCircle className="w-3 h-3" /> Aceito
      </span>
    )
  if (situacaoNome === STATUS_DOCUMENTO.RECUSADO)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-800 border border-red-300">
        <XCircle className="w-3 h-3" /> Recusado
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800 border border-yellow-300">
      <Clock className="w-3 h-3" /> Entregue
    </span>
  )
}

// ── InfoSection ───────────────────────────────────────────────────────────────

function InfoSection({ data, id }: { data: FormalizacaoData; id: number }) {
  const [open, setOpen] = useState(true)
  const navigate = useNavigate()
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <span className="font-semibold text-gray-800">Informações do Processo</span>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(ROUTES.ANALISE.PRE_PROCESSOS.DETAIL(id)) }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50 transition-colors"
          >
            <ExternalLink className="w-3 h-3" /> Detalhes
          </button>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>
      {open && (
        <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-gray-100 pt-4">
          <Field label="Número do Processo" value={data.numeroProcesso} />
          <Field label="Requerente" value={data.requerente} />
          <Field label="Data de Solicitação" value={formatDate(data.dataSolicitacao)} />
          <Field label="Nº do Empreendimento" value={data.nrEmpreendimento || '—'} />
          <Field label="Nome do Empreendimento" value={data.nomeEmpreendimento || '—'} />
          <Field
            label="Atividades Realizadas"
            value={data.atividadesRealizadas.length > 0 ? data.atividadesRealizadas.join(', ') : '—'}
          />
        </div>
      )}
    </div>
  )
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="mt-0.5 text-sm text-gray-900">{value || '—'}</p>
    </div>
  )
}

// ── DocumentoRow ──────────────────────────────────────────────────────────────

interface DocumentoRowProps {
  doc: DocumentoFormalizacao
  situacaoNome: string
  motivo: string
  onMotivo: (id: number, value: string) => void
  onAceitar: (id: number) => void
  onRecusar: (id: number) => void
  onView: (doc: DocumentoFormalizacao) => void
  loading: boolean
}

function DocumentoRow({ doc, situacaoNome, motivo, onMotivo, onAceitar, onRecusar, onView, loading }: DocumentoRowProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-gray-400 shrink-0" />
          <span className="text-sm text-gray-800 truncate">
            {doc.nomeDocumento || '—'}
          </span>
        </div>
        <div className="shrink-0">{situacaoBadge(situacaoNome)}</div>
      </div>

      <div className="flex items-end gap-2">
        <textarea
          value={motivo}
          onChange={(e) => onMotivo(doc.id, e.target.value)}
          placeholder="Motivo de recusa (obrigatório para recusar)"
          disabled={loading}
          rows={2}
          className="flex-1 text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400 resize-none"
        />
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onView(doc)}
            disabled={!doc.cdMinio || loading}
            title="Visualizar documento"
            className="p-1.5 rounded text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onAceitar(doc.id)}
            disabled={loading || situacaoNome === STATUS_DOCUMENTO.ACEITO}
            title="Aceitar documento"
            className="p-1.5 rounded text-white bg-green-700 hover:bg-green-800 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onRecusar(doc.id)}
            disabled={loading || situacaoNome === STATUS_DOCUMENTO.RECUSADO}
            title="Recusar documento"
            className="p-1.5 rounded text-white bg-red-700 hover:bg-red-800 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

// ── GrupoDocumento ────────────────────────────────────────────────────────────

interface GrupoDocumentoProps {
  grupo: GrupoDocumentoFormalizacao
  docStatuses: Record<number, string>
  motivos: Record<number, string>
  onMotivo: (id: number, value: string) => void
  onAceitar: (id: number) => void
  onRecusar: (id: number) => void
  onView: (doc: DocumentoFormalizacao) => void
  loading: boolean
}

function GrupoDocumento({ grupo, docStatuses, motivos, onMotivo, onAceitar, onRecusar, onView, loading }: GrupoDocumentoProps) {
  const [open, setOpen] = useState(true)

  const title =
    grupo.tipoGrupo === 'participe'
      ? `Partícipe: ${grupo.nomeParticipe || '—'}`
      : grupo.tipoGrupo === 'atividade'
      ? `Atividade: ${grupo.nomeAtividade || '—'}`
      : 'Documentos Gerais'

  const subtitle =
    grupo.tipoGrupo === 'participe'
      ? [grupo.papelParticipe, grupo.numeroDocumentoParticipe ? `Doc: ${grupo.numeroDocumentoParticipe}` : null]
          .filter(Boolean)
          .join(' · ') || null
      : grupo.tipoGrupo === 'atividade' && grupo.potencialPoluidor
      ? `Potencial poluidor: ${grupo.potencialPoluidor}`
      : null

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <div>
          <p className="font-medium text-gray-800 text-sm">{title}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{grupo.documentos.length} documento(s)</span>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2 border-t border-gray-100 pt-3">
          {grupo.documentos.map((doc) => (
            <DocumentoRow
              key={doc.id}
              doc={doc}
              situacaoNome={docStatuses[doc.id] ?? doc.situacaoNome}
              motivo={motivos[doc.id] ?? doc.motivoRecusa ?? ''}
              onMotivo={onMotivo}
              onAceitar={onAceitar}
              onRecusar={onRecusar}
              onView={onView}
              loading={loading}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── CentroTree ────────────────────────────────────────────────────────────────

interface CentroTreeProps {
  centros: CentroInformacaoItem[]
  value: number | null
  onChange: (id: number) => void
}

function CentroTree({ centros, value, onChange }: CentroTreeProps) {
  const childrenMap = new Map<number | null, CentroInformacaoItem[]>()
  for (const c of centros) {
    const key = c.parentId ?? null
    if (!childrenMap.has(key)) childrenMap.set(key, [])
    childrenMap.get(key)!.push(c)
  }

  const hasChildren = (id: number) => (childrenMap.get(id)?.length ?? 0) > 0

  const [expanded, setExpanded] = useState<Set<number>>(() => {
    const parentIds = new Set<number>()
    for (const c of centros) {
      if (c.parentId !== null) parentIds.add(c.parentId)
    }
    return parentIds
  })

  const toggle = (id: number) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })

  const renderNode = (node: CentroInformacaoItem, depth: number): ReactNode => {
    const isParent = hasChildren(node.id)
    const isOpen = expanded.has(node.id)
    const isSelected = value === node.id
    const children = isParent ? (childrenMap.get(node.id) ?? []) : []

    return (
      <div key={node.id}>
        <div
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          className={[
            'flex items-center gap-2 py-1.5 pr-3 rounded select-none',
            isParent
              ? 'cursor-pointer'
              : isSelected
                ? 'cursor-pointer bg-blue-50'
                : 'cursor-pointer hover:bg-gray-50',
          ].join(' ')}
          onClick={() => (isParent ? toggle(node.id) : onChange(node.id))}
        >
          {isParent ? (
            isOpen
              ? <ChevronDown className="w-3.5 h-3.5 shrink-0 text-gray-400" />
              : <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" />
          ) : (
            <div
              className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${
                isSelected ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
              }`}
            />
          )}
          <span
            className={[
              'text-sm truncate',
              isParent
                ? 'font-medium text-gray-500'
                : isSelected
                  ? 'font-medium text-blue-700'
                  : 'text-gray-700',
            ].join(' ')}
          >
            {node.nome}{node.sigla ? ` (${node.sigla})` : ''}
          </span>
        </div>
        {isParent && isOpen && children.map((child) => renderNode(child, depth + 1))}
      </div>
    )
  }

  const ids = new Set(centros.map((c) => c.id))
  const roots = centros.filter((c) => c.parentId === null || !ids.has(c.parentId))

  return (
    <div className="border border-gray-300 rounded-lg max-h-96 overflow-y-auto py-1">
      {roots.length === 0 ? (
        <p className="text-sm text-gray-400 px-3 py-2">Nenhum setor disponível</p>
      ) : (
        roots.map((r) => renderNode(r, 0))
      )}
    </div>
  )
}

// ── ConfirmacaoModal ──────────────────────────────────────────────────────────

interface ConfirmacaoModalProps {
  data: FormalizacaoData
  centros: CentroInformacaoItem[]
  centroId: number | null
  submitting: boolean
  onCentroChange: (id: number | null) => void
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmacaoModal({
  data,
  centros,
  centroId,
  submitting,
  onCentroChange,
  onConfirm,
  onCancel,
}: ConfirmacaoModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full p-8 space-y-5">
        <h2 className="text-lg font-bold text-gray-900">Confirmar Formalização do Processo</h2>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 grid grid-cols-2 gap-3">
          <Field label="Número do Processo" value={data.numeroProcesso} />
          <Field label="Requerente" value={data.requerente} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Gerência / Setor de Destino <span className="text-red-500">*</span>
          </label>
          <CentroTree
            centros={centros}
            value={centroId}
            onChange={(id) => onCentroChange(id)}
          />
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-sm text-amber-800">
            Após a formalização, o pré-processo será convertido em Processo Administrativo com situação{' '}
            <strong>Aguardando Análise</strong>. Esta ação não pode ser desfeita.
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={!centroId || submitting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirmar Formalização
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function FormalizarPreProcessoPage() {
  const { id } = useParams<{ id: string }>()
  const processRequestId = Number(id)
  const navigate = useNavigate()

  const [data, setData] = useState<FormalizacaoData | null>(null)
  const [centros, setCentros] = useState<CentroInformacaoItem[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  // local doc status overrides: docId → situacaoNome
  const [docStatuses, setDocStatuses] = useState<Record<number, string>>({})
  // motivos de recusa: docId → string
  const [motivos, setMotivos] = useState<Record<number, string>>({})

  // modal state
  const [showModal, setShowModal] = useState(false)
  const [recusarModalOpen, setRecusarModalOpen] = useState(false)
  const [centroId, setCentroId] = useState<number | null>(null)
  const [observacao, setObservacao] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const result = await solicitacaoProcessoService.getFormalizacao(processRequestId)
      setData(result)
      // initialise statuses and motivos from API
      const statuses: Record<number, string> = {}
      const motivosInit: Record<number, string> = {}
      for (const grupo of result.gruposDocumento) {
        for (const doc of grupo.documentos) {
          statuses[doc.id] = doc.situacaoNome
          motivosInit[doc.id] = doc.motivoRecusa ?? ''
        }
      }
      setDocStatuses(statuses)
      setMotivos(motivosInit)
    } catch (err) {
      const msg = getApiError(err, 'Erro ao carregar dados de formalização.')
      toast.error(msg)
      navigate(ROUTES.ANALISE.PRE_PROCESSOS.LIST, { replace: true })
    } finally {
      setLoading(false)
    }
  }, [processRequestId, navigate])

  useEffect(() => {
    loadData()
    solicitacaoProcessoService.listCentrosInformacao(processRequestId)
      .then(setCentros)
      .catch(() => undefined)
  }, [loadData, processRequestId])

  // ── computed ────────────────────────────────────────────────────────────────
  const allDocs = data?.gruposDocumento.flatMap((g) => g.documentos) ?? []
  const { accepted, refused, pending } = contarDocumentosPorSituacao(allDocs, docStatuses)
  const canFormalizar = canFormalizarProcesso(allDocs, docStatuses)

  // ── actions ─────────────────────────────────────────────────────────────────
  const handleMotivo = (docId: number, value: string) =>
    setMotivos((prev) => ({ ...prev, [docId]: value }))

  const handleAceitar = async (docId: number) => {
    setActionLoading(true)
    try {
      await solicitacaoProcessoService.aceitarDocumento(processRequestId, docId)
      setDocStatuses((prev) => ({ ...prev, [docId]: STATUS_DOCUMENTO.ACEITO }))
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao aceitar documento.'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleRecusar = async (docId: number) => {
    const motivo = motivos[docId]?.trim()
    if (!motivo) {
      toast.warning('Informe o motivo de recusa antes de recusar.')
      return
    }
    setActionLoading(true)
    try {
      await solicitacaoProcessoService.recusarDocumento(processRequestId, docId, motivo)
      setDocStatuses((prev) => ({ ...prev, [docId]: STATUS_DOCUMENTO.RECUSADO }))
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao recusar documento.'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleAceitarTodos = async () => {
    setActionLoading(true)
    try {
      await solicitacaoProcessoService.aceitarTodosDocumentos(processRequestId)
      setDocStatuses((prev) => {
        const next = { ...prev }
        for (const doc of allDocs) next[doc.id] = STATUS_DOCUMENTO.ACEITO
        return next
      })
      toast.success('Todos os documentos foram aceitos.')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao aceitar todos os documentos.'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleRecusarTodos = async () => {
    const erro = validarRecusarTodos(allDocs, docStatuses, motivos)
    if (erro) {
      toast.warning(erro)
      return
    }
    const items = getDocsParaRecusar(allDocs, docStatuses, motivos)
    if (items.length === 0) {
      toast.info('Não há documentos pendentes para recusar.')
      return
    }
    setActionLoading(true)
    try {
      await solicitacaoProcessoService.recusarTodosDocumentos(processRequestId, items)
      setDocStatuses((prev) => {
        const next = { ...prev }
        for (const item of items) next[item.id] = STATUS_DOCUMENTO.RECUSADO
        return next
      })
      toast.success('Todos os documentos foram recusados.')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao recusar todos os documentos.'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmarFormalizacao = async () => {
    if (!centroId) return
    setSubmitting(true)
    try {
      await solicitacaoProcessoService.formalizarPreProcesso(processRequestId, {
        centroInformacaoId: centroId,
        observacaoGeral: observacao || undefined,
      })
      toast.success('Processo formalizado com sucesso.')
      navigate(ROUTES.ANALISE.PRE_PROCESSOS.LIST)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao formalizar o processo.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleViewDocument = async (doc: DocumentoFormalizacao) => {
    if (!doc.cdMinio) return
    try {
      const url = await solicitacaoProcessoService.getDocumentDownloadUrl(processRequestId, doc.documentId, doc.pessoaId)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao obter URL do documento.'))
    }
  }

  const handleRecusarProcesso = async () => {
    setRecusarModalOpen(false)
    setActionLoading(true)
    try {
      await solicitacaoProcessoService.recusarPreProcesso(processRequestId)
      toast.success('Processo recusado. Situação alterada para Pendente.')
      navigate(ROUTES.ANALISE.PRE_PROCESSOS.LIST)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao recusar o processo.'))
    } finally {
      setActionLoading(false)
    }
  }

  // ── render ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="content-area p-6 flex items-center justify-center min-h-64">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="content-area p-6">
        <p className="text-gray-500">Não foi possível carregar os dados.</p>
      </div>
    )
  }

  return (
    <>
      <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4 pb-28">
        {/* Header */}
        <div className="flex items-start gap-3">
          <button
            onClick={() => navigate(ROUTES.ANALISE.PRE_PROCESSOS.LIST)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Formalização de Pré-processo</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Analise e aceite ou recuse cada documento. Todos os obrigatórios devem ser aceitos para formalizar.
            </p>
          </div>
        </div>

        {/* Informações */}
        <InfoSection data={data} id={processRequestId} />

        {/* Documentos */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Documentos para Análise</h2>
            <div className="flex gap-2">
              <button
                onClick={handleAceitarTodos}
                disabled={actionLoading || allDocs.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-green-700 rounded-lg hover:bg-green-800 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Aceitar Todos
              </button>
              <button
                onClick={handleRecusarTodos}
                disabled={actionLoading || allDocs.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" /> Recusar Todos
              </button>
            </div>
          </div>

          {data.gruposDocumento.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500">
              <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">Nenhum documento encontrado nesta solicitação.</p>
            </div>
          ) : (
            data.gruposDocumento.map((grupo, idx) => (
              <GrupoDocumento
                key={idx}
                grupo={grupo}
                docStatuses={docStatuses}
                motivos={motivos}
                onMotivo={handleMotivo}
                onAceitar={handleAceitar}
                onRecusar={handleRecusar}
                onView={handleViewDocument}
                loading={actionLoading}
              />
            ))
          )}
        </div>

        {/* Observação Geral */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 space-y-2">
          <label className="block text-sm font-semibold text-gray-800">Observação Geral</label>
          <textarea
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            rows={3}
            placeholder="Registre aqui comentários gerais que acompanharão o processo após a formalização..."
            className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
          />
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-1.5 text-sm">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="font-semibold text-green-700">{accepted}</span>
              <span className="text-gray-500">aceitos</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <XCircle className="w-4 h-4 text-red-500" />
              <span className="font-semibold text-red-700">{refused}</span>
              <span className="text-gray-500">recusados</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="font-semibold text-gray-700">{pending}</span>
              <span className="text-gray-500">pendentes</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setRecusarModalOpen(true)}
              disabled={actionLoading || refused === 0}
              className="px-4 py-2 text-sm font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
            >
              Recusar Processo
            </button>
            <button
              onClick={() => setShowModal(true)}
              disabled={actionLoading || !canFormalizar}
              title={!canFormalizar ? 'Todos os documentos obrigatórios devem estar aceitos' : undefined}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
            >
              Formalizar Processo
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={recusarModalOpen}
        title="Recusar Pré-processo"
        subtitle="Esta ação não poderá ser desfeita."
        description="A situação do processo será alterada para Pendente e o requerente poderá efetuar a retificação dos documentos."
        confirmLabel="Recusar Processo"
        cancelLabel="Cancelar"
        variant="danger"
        loading={actionLoading}
        onConfirm={handleRecusarProcesso}
        onCancel={() => setRecusarModalOpen(false)}
      />

      {/* Modal */}
      {showModal && (
        <ConfirmacaoModal
          data={data}
          centros={centros}
          centroId={centroId}
          submitting={submitting}
          onCentroChange={setCentroId}
          onConfirm={handleConfirmarFormalizacao}
          onCancel={() => setShowModal(false)}
        />
      )}
    </>
  )
}
