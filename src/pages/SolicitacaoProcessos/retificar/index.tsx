import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FileText,
  Upload,
  Eye,
  Users,
  Activity,
  Layers,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react'
import {
  solicitacaoProcessoService,
  STATUS_DOCUMENTO,
  type FormalizacaoData,
  type GrupoDocumentoFormalizacao,
  type DocumentoFormalizacao,
} from '@services/solicitacaoProcesso.service'
import { isDocumentoDone, validarSubmissaoRetificacao } from '@business/solicitacaoProcesso/retificacao.business'
import { getApiError } from '@utils/error'
import { ROUTES } from '@constants/routes'

// ── helpers ──────────────────────────────────────────────────────────────────

function hasFile(doc: DocumentoFormalizacao) {
  return doc.cdMinio !== null
}

function toAcceptStr(extensions: string[]) {
  if (!extensions.length) return undefined
  return extensions.map((e) => (e.startsWith('.') ? e.toLowerCase() : `.${e.toLowerCase()}`)).join(',')
}

// ── DocumentRow ───────────────────────────────────────────────────────────────

function DocumentRow({
  doc,
  processRequestId,
  onView,
  onUploaded,
}: {
  doc: DocumentoFormalizacao
  processRequestId: number
  onView: (doc: DocumentoFormalizacao) => void
  onUploaded: () => void
}) {
  const [isUploading, setIsUploading] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const extensions = doc.allowedExtensions ?? []
  const refused = doc.situacaoNome === STATUS_DOCUMENTO.RECUSADO
  const accepted = doc.situacaoNome === STATUS_DOCUMENTO.ACEITO

  async function uploadFile(file: File) {
    if (extensions.length) {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
      const allowed = extensions.some((e) => e.toLowerCase().replace(/^\./, '') === ext)
      if (!allowed) {
        toast.error(`Tipo não permitido. Aceitos: ${extensions.map((e) => e.toUpperCase()).join(', ')}`)
        return
      }
    }
    setIsUploading(true)
    try {
      await solicitacaoProcessoService.uploadDocumentoRetificacao(
        processRequestId,
        doc.documentId,
        doc.pessoaId ?? null,
        doc.obrigatorio,
        file,
      )
      toast.success('Documento enviado com sucesso.')
      onUploaded()
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao enviar o documento.'))
    } finally {
      setIsUploading(false)
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragOver(false)
    if (isUploading) return
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      className="hidden"
      accept={toAcceptStr(extensions)}
      onChange={handleFileChange}
      disabled={isUploading}
    />
  )

  const statusBadge = refused ? (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded leading-none bg-red-50 text-red-700 border border-red-200 shrink-0">
      <XCircle className="w-2.5 h-2.5" /> Recusado
    </span>
  ) : accepted ? (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded leading-none bg-green-50 text-green-700 border border-green-200 shrink-0">
      <CheckCircle2 className="w-2.5 h-2.5" /> Aceito
    </span>
  ) : (
    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded leading-none bg-gray-100 text-gray-500 shrink-0">
      Entregue
    </span>
  )

  const fileIconColor = refused ? 'text-red-400' : accepted ? 'text-green-500' : 'text-gray-400'

  if (isUploading) {
    return (
      <div className="flex items-center gap-2 py-2 px-3 border-t border-gray-100 first:border-t-0 bg-gray-50">
        <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shrink-0" />
        <span className="text-sm text-gray-700 flex-1 truncate">
          {doc.nomeDocumento ?? `Documento ${doc.documentId}`}
        </span>
        {statusBadge}
        <span className="text-xs text-gray-400 shrink-0">Enviando...</span>
        {fileInput}
      </div>
    )
  }

  if (hasFile(doc)) {
    return (
      <div className="border-t border-gray-100 first:border-t-0">
        <div className="flex items-center gap-2 py-2 px-3 hover:bg-gray-50 transition-colors">
          <FileText className={`w-3.5 h-3.5 shrink-0 ${fileIconColor}`} />
          <div className="min-w-0 flex-1 flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm text-gray-800 truncate">
                {doc.nomeDocumento ?? `Documento ${doc.documentId}`}
              </span>
              {statusBadge}
              {extensions.length > 0 && (
                <span className="text-[10px] text-gray-400">
                  {extensions.map((e) => e.toUpperCase()).join(' · ')}
                </span>
              )}
            </div>
            {doc.arquivo && (
              <span className="text-xs text-gray-500 truncate">{doc.arquivo}</span>
            )}
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={() => onView(doc)}
              className="p-1.5 text-blue-600 hover:bg-blue-100 rounded transition-colors"
              title="Visualizar"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => inputRef.current?.click()}
              className="p-1.5 text-amber-600 hover:bg-amber-100 rounded transition-colors"
              title="Substituir arquivo"
            >
              <Upload className="w-4 h-4" />
            </button>
          </div>
          {fileInput}
        </div>
        {refused && doc.motivoRecusa && (
          <div className="mx-3 mb-2 flex items-start gap-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{doc.motivoRecusa}</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className={`flex items-center gap-2 py-2.5 px-3 border-t border-gray-100 first:border-t-0 cursor-pointer select-none transition-colors ${
        isDragOver ? 'bg-blue-50 ring-2 ring-inset ring-blue-300' : 'hover:bg-gray-50'
      }`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false) }}
      onDrop={handleDrop}
    >
      <FileText className="w-3.5 h-3.5 shrink-0 text-gray-300" />
      <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
        <span className="text-sm text-gray-700 truncate">
          {doc.nomeDocumento ?? `Documento ${doc.documentId}`}
        </span>
        {statusBadge}
        {extensions.length > 0 && (
          <span className="text-[10px] text-gray-400">
            {extensions.map((e) => e.toUpperCase()).join(' · ')}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0 text-xs text-gray-400">
        {isDragOver ? (
          <span className="text-blue-600 font-medium">Solte aqui</span>
        ) : (
          <>
            <Upload className="w-3.5 h-3.5" />
            <span>Clique ou arraste</span>
          </>
        )}
      </div>
      {fileInput}
    </div>
  )
}

// ── ParticipantCard ────────────────────────────────────────────────────────────

function ParticipantCard({
  grupo,
  processRequestId,
  onView,
  onUploaded,
}: {
  grupo: GrupoDocumentoFormalizacao
  processRequestId: number
  onView: (doc: DocumentoFormalizacao) => void
  onUploaded: () => void
}) {
  const done = grupo.documentos.filter(isDocumentoDone).length
  const total = grupo.documentos.length
  const allDone = total > 0 && done === total
  const [open, setOpen] = useState(true)

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-3 py-2.5 text-left bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        {allDone ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-green-600" />
        ) : (
          <FileText className="w-4 h-4 shrink-0 text-gray-400" />
        )}
        <span className="text-sm font-semibold text-gray-900 flex-1">
          {grupo.nomeParticipe ?? grupo.nomeAtividade ?? 'Grupo'}
        </span>
        <span className={`text-xs mr-1 font-medium ${allDone ? 'text-green-600' : 'text-gray-400'}`}>
          {done}/{total}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`}
        />
      </button>
      {open && (
        <div className="border-t border-gray-100 bg-white">
          {grupo.documentos.map((doc) => (
            <DocumentRow
              key={`${doc.documentId}-${doc.pessoaId ?? 'null'}`}
              doc={doc}
              processRequestId={processRequestId}
              onView={onView}
              onUploaded={onUploaded}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Section ────────────────────────────────────────────────────────────────────

function Section({
  title,
  subtitle,
  icon,
  grupos,
  processRequestId,
  onView,
  onUploaded,
}: {
  title: string
  subtitle?: string
  icon: React.ReactNode
  grupos: GrupoDocumentoFormalizacao[]
  processRequestId: number
  onView: (doc: DocumentoFormalizacao) => void
  onUploaded: () => void
}) {
  const allDocs = useMemo(() => grupos.flatMap((g) => g.documentos), [grupos])
  const done = allDocs.filter(isDocumentoDone).length
  const total = allDocs.length
  const allDone = total > 0 && done === total
  const [open, setOpen] = useState(true)

  if (grupos.length === 0) return null

  const isSingleFlat = grupos.length === 1 && grupos[0].tipoGrupo === 'geral'

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-5 py-4 text-left bg-white hover:bg-gray-50 transition-colors"
      >
        <div className="shrink-0">{icon}</div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-semibold ${allDone ? 'text-green-600' : 'text-gray-500'}`}>
            {done}/{total}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`}
          />
        </div>
      </button>

      {open && (
        <div className={`border-t border-gray-100 bg-gray-50/50 ${isSingleFlat ? '' : 'p-4 space-y-3'}`}>
          {isSingleFlat ? (
            grupos[0].documentos.map((doc) => (
              <DocumentRow
                key={`${doc.documentId}-${doc.pessoaId ?? 'null'}`}
                doc={doc}
                processRequestId={processRequestId}
                onView={onView}
                onUploaded={onUploaded}
              />
            ))
          ) : (
            grupos.map((grupo, idx) => (
              <ParticipantCard
                key={idx}
                grupo={grupo}
                processRequestId={processRequestId}
                onView={onView}
                onUploaded={onUploaded}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}

// ── ProgressBar ────────────────────────────────────────────────────────────────

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const allDone = done === total && total > 0

  return (
    <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-600">Documentos entregues</span>
        <span className={`text-xs font-semibold ${allDone ? 'text-green-600' : 'text-gray-700'}`}>
          {done}/{total}
        </span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${allDone ? 'bg-green-500' : 'bg-blue-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function RetificarPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const processRequestId = Number(id)

  const [data, setData] = useState<FormalizacaoData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const result = await solicitacaoProcessoService.getRetificacao(processRequestId)
      setData(result)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao carregar dados do processo.'))
    } finally {
      setLoading(false)
    }
  }, [processRequestId])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleView(doc: DocumentoFormalizacao) {
    if (!doc.cdMinio) return
    try {
      const url = await solicitacaoProcessoService.getDocumentDownloadUrl(
        processRequestId,
        doc.documentId,
        doc.pessoaId,
      )
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao abrir o documento.'))
    }
  }

  async function handleSalvarProgresso() {
    setSaving(true)
    try {
      await solicitacaoProcessoService.salvarProgressoRetificacao(processRequestId)
      toast.success('Progresso salvo com sucesso.')
      navigate(ROUTES.SOLICITACAO_PROCESSOS.LIST)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao salvar progresso.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleSubmeter() {
    const erroValidacao = validarSubmissaoRetificacao(grupos)
    if (erroValidacao) {
      toast.error(erroValidacao)
      return
    }

    setSubmitting(true)
    try {
      await solicitacaoProcessoService.submeterRetificacao(processRequestId)
      toast.success('Retificação submetida com sucesso!')
      navigate(ROUTES.SOLICITACAO_PROCESSOS.LIST)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao submeter a retificação.'))
    } finally {
      setSubmitting(false)
    }
  }

  const grupos = useMemo(() => data?.gruposDocumento ?? [], [data])
  const participeGrupos = useMemo(() => grupos.filter((g) => g.tipoGrupo === 'participe'), [grupos])
  const atividadeGrupos = useMemo(() => grupos.filter((g) => g.tipoGrupo === 'atividade'), [grupos])
  const geralGrupos = useMemo(() => grupos.filter((g) => g.tipoGrupo === 'geral'), [grupos])

  const allDocs = useMemo(() => grupos.flatMap((g) => g.documentos), [grupos])
  const totalDocs = allDocs.length
  const doneDocs = allDocs.filter(isDocumentoDone).length

  const busy = saving || submitting

  return (
    <div className="content-area flex flex-col h-[calc(100dvh-96px)] sm:h-[calc(100dvh-120px)]">

      <div className={`flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 lg:p-6 ${loading || !data ? 'flex items-center justify-center' : 'space-y-4'}`}>

        {loading ? (
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
            <p className="text-sm text-gray-500">Carregando documentos...</p>
          </div>
        ) : !data ? (
          <p className="text-sm text-gray-400">Processo não encontrado.</p>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Retificação de Processo</h1>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500">Número:</span>{' '}
                <span className="font-medium">{data.numeroProcesso ?? '—'}</span>
              </div>
              <div>
                <span className="text-gray-500">Requerente:</span>{' '}
                <span className="font-medium">{data.requerente}</span>
              </div>
              {data.nomeEmpreendimento && (
                <div className="sm:col-span-2">
                  <span className="text-gray-500">Empreendimento:</span>{' '}
                  <span className="font-medium">{data.nomeEmpreendimento}</span>
                </div>
              )}
            </div>

            {totalDocs > 0 && <ProgressBar done={doneDocs} total={totalDocs} />}

            <Section
              title="Partícipes"
              subtitle="Documentos pessoais exigidos de cada partícipe"
              icon={<Users className="w-5 h-5 text-purple-600" />}
              grupos={participeGrupos}
              processRequestId={processRequestId}
              onView={handleView}
              onUploaded={loadData}
            />
            <Section
              title="Documentos Gerais"
              subtitle="Documentos exigidos pelo tipo de licença"
              icon={<Layers className="w-5 h-5 text-blue-600" />}
              grupos={geralGrupos}
              processRequestId={processRequestId}
              onView={handleView}
              onUploaded={loadData}
            />
            <Section
              title="Atividades do Empreendimento"
              subtitle="Documentos exigidos pelas atividades cadastradas"
              icon={<Activity className="w-5 h-5 text-green-600" />}
              grupos={atividadeGrupos}
              processRequestId={processRequestId}
              onView={handleView}
              onUploaded={loadData}
            />

            {totalDocs === 0 && (
              <div className="text-center py-12 text-sm text-gray-400 border border-dashed border-gray-200 rounded-xl">
                Nenhum documento encontrado para este processo.
              </div>
            )}
          </>
        )}
      </div>

      <div className="shrink-0 border-t border-gray-200 bg-white px-4 py-3 flex justify-end gap-3 rounded-b-[12px]">
        <button
          onClick={() => navigate(ROUTES.SOLICITACAO_PROCESSOS.LIST)}
          disabled={busy}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Voltar
        </button>
        <button
          onClick={handleSalvarProgresso}
          disabled={busy || loading || !data}
          className="px-4 py-2 text-sm rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Salvando...' : 'Salvar Progresso'}
        </button>
        <button
          onClick={handleSubmeter}
          disabled={busy || loading || !data}
          className="px-4 py-2 text-sm rounded-lg bg-green-700 text-white hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submetendo...' : 'Submeter'}
        </button>
      </div>
    </div>
  )
}
