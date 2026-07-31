import { useState, useEffect, useRef, useMemo } from 'react'
import {
  FileText,
  Upload,
  ArrowLeft,
  ArrowRight,
  Eye,
  Download,
  Trash2,
  AlertTriangle,
  User,
  Users,
  Layers,
  Activity,
  ChevronDown,
  CheckCircle2,
  X,
} from 'lucide-react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useInscricaoStore } from '@stores/inscricao.store'
import { ConfirmModal } from '@components/ConfirmModal'
import { SaveProgressButton } from '@components/SaveProgressButton'
import { CancelButton } from '@components/CancelButton'
import {
  processRequestService,
  type RequiredDocument,
  type DocumentsStepResponse,
} from '@services/processRequest.service'
import type {
  WizardStepProps,
  ParticipantGroup,
  RowCallbacks,
} from '@interfaces/components/solicitacaoProcessoWizard.interface'

function docKey(doc: RequiredDocument) {
  return `${doc.documentId}-${doc.personId ?? 'null'}`
}

function hasUpload(doc: RequiredDocument) { return doc.uploadedArquivo !== null }
function hasPreload(doc: RequiredDocument) { return doc.preloadedArquivo !== null }
function hasAnyFile(doc: RequiredDocument) { return hasUpload(doc) || hasPreload(doc) }

function toAcceptStr(doc: RequiredDocument) {
  return doc.allowedExtensions?.length
    ? doc.allowedExtensions.map(e => e.startsWith('.') ? e.toLowerCase() : `.${e.toLowerCase()}`).join(',')
    : '.pdf,.doc,.docx,.jpg,.jpeg,.png'
}

function isExtensionAllowed(doc: RequiredDocument, file: File): boolean {
  if (!doc.allowedExtensions?.length) return true
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return doc.allowedExtensions.some(e => e.toLowerCase().replace(/^\./, '') === ext)
}

function extensionErrorMsg(doc: RequiredDocument): string {
  return `Tipo de arquivo não permitido. Aceito: ${doc.allowedExtensions.map(e => e.toUpperCase()).join(', ')}`
}

function groupByParticipant(docs: RequiredDocument[]): ParticipantGroup[] {
  const map = new Map<number | null, ParticipantGroup>()
  for (const d of docs) {
    const existing = map.get(d.personId)
    if (existing) existing.docs.push(d)
    else map.set(d.personId, { personId: d.personId, personName: d.personName, docs: [d] })
  }
  return Array.from(map.values())
}


function DocumentRow({
  entry, uploading, stagedFiles, onStage, onUnstage, onDelete, onDownload,
}: { entry: RequiredDocument } & RowCallbacks) {
  const key = docKey(entry)
  const isUploading = uploading === key
  const uploaded = hasUpload(entry)
  const preloaded = hasPreload(entry)
  const hasFile = uploaded || preloaded
  const staged = stagedFiles.get(key)?.file ?? null
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (!file || isUploading) return
    if (!isExtensionAllowed(entry, file)) { toast.error(extensionErrorMsg(entry)); return }
    onStage(entry, file)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    if (!isUploading) setIsDragOver(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false)
  }

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      className="hidden"
      accept={toAcceptStr(entry)}
      onChange={e => {
        const file = e.target.files?.[0]
        if (file) {
          if (!isExtensionAllowed(entry, file)) toast.error(extensionErrorMsg(entry))
          else onStage(entry, file)
        }
        e.target.value = ''
      }}
    />
  )

  const badge = (
    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded leading-none shrink-0 ${
      entry.isRequired ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'
    }`}>
      {entry.isRequired ? 'Obrigatório' : 'Opcional'}
    </span>
  )

  if (isUploading) {
    return (
      <div className="flex items-center gap-2 py-2 px-3 border-t border-gray-100 first:border-t-0 bg-gray-50">
        <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shrink-0" />
        <span className="text-sm text-gray-700 flex-1 truncate">{entry.documentName ?? `Documento ${entry.documentId}`}</span>
        {badge}
        <span className="text-xs text-gray-400 shrink-0">Enviando...</span>
        {fileInput}
      </div>
    )
  }

  if (staged) {
    return (
      <div className="flex items-center gap-2 py-2 px-3 border-t border-gray-100 first:border-t-0 bg-amber-50">
        <FileText className="w-3.5 h-3.5 shrink-0 text-amber-500" />
        <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
          <span className="text-sm text-gray-800 truncate">{entry.documentName ?? `Documento ${entry.documentId}`}</span>
          {badge}
          <span className="text-xs text-amber-700 font-medium truncate max-w-[180px]">{staged.name}</span>
          <span className="text-xs text-gray-400">({(staged.size / 1024).toFixed(0)} KB)</span>
        </div>
        <span className="text-xs text-amber-600 font-medium shrink-0 mr-1 whitespace-nowrap">Aguardando envio</span>
        <button
          type="button"
          onClick={() => onUnstage(entry)}
          className="p-1.5 text-gray-400 hover:bg-amber-100 hover:text-gray-600 rounded transition-colors shrink-0"
          title="Cancelar seleção"
        >
          <X className="w-4 h-4" />
        </button>
        {fileInput}
      </div>
    )
  }

  if (hasFile) {
    return (
      <div className="flex items-center gap-2 py-2 px-3 border-t border-gray-100 first:border-t-0 hover:bg-gray-50 transition-colors">
        <FileText className="w-3.5 h-3.5 shrink-0 text-green-500" />
        <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
          <span className="text-sm text-gray-800 truncate">
            {entry.documentName ?? `Documento ${entry.documentId}`}
          </span>
          {badge}
          {entry.uploadedArquivo && (
            <span className="text-xs text-gray-400 font-mono truncate max-w-[200px]">{entry.uploadedArquivo}</span>
          )}
        </div>
        <span className="text-xs shrink-0 ml-1">
          {preloaded && !uploaded && <span className="text-blue-600 font-medium">Pré-carregado</span>}
          {uploaded && <span className="text-green-600 font-medium">Enviado</span>}
        </span>
        <div className="flex items-center gap-0.5 shrink-0">
          <button onClick={() => onDownload(entry)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded transition-colors" title="Visualizar">
            <Eye className="w-4 h-4" />
          </button>
          <button onClick={() => onDownload(entry)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors" title="Baixar">
            <Download className="w-4 h-4" />
          </button>
          <button onClick={() => inputRef.current?.click()} className="p-1.5 text-amber-600 hover:bg-amber-100 rounded transition-colors" title="Substituir">
            <Upload className="w-4 h-4" />
          </button>
          {uploaded && (
            <button onClick={() => onDelete(entry)} className="p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors" title="Remover">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
        {fileInput}
      </div>
    )
  }

  return (
    <div
      className={`flex items-center gap-2 py-2.5 px-3 border-t border-gray-100 first:border-t-0 cursor-pointer select-none transition-colors ${
        isDragOver ? 'bg-blue-50 ring-2 ring-inset ring-blue-300' : 'hover:bg-gray-50'
      }`}
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <FileText className={`w-3.5 h-3.5 shrink-0 ${entry.isRequired ? 'text-red-400' : 'text-gray-300'}`} />
      <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
        <span className="text-sm text-gray-700 truncate">
          {entry.documentName ?? `Documento ${entry.documentId}`}
        </span>
        {badge}
        {entry.allowedExtensions?.length > 0 && (
          <span className="text-[10px] text-gray-400">
            {entry.allowedExtensions.map(e => e.toUpperCase()).join(' · ')}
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

function ParticipantCard({ personId, personName, docs, callbacks }: ParticipantGroup & { callbacks: RowCallbacks }) {
  const allComplete = docs.every(hasAnyFile)
  const [open, setOpen] = useState(!allComplete) // auto-colapsa partícipes completos

  return (
    <div className={`border rounded-lg overflow-hidden ${allComplete ? 'border-green-200' : 'border-gray-200'}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center gap-2 px-3 py-2.5 text-left transition-colors ${
          allComplete ? 'bg-green-50 hover:bg-green-100' : 'bg-gray-50 hover:bg-gray-100'
        }`}
      >
        {allComplete
          ? <CheckCircle2 className="w-4 h-4 shrink-0 text-green-600" />
          : <User className="w-4 h-4 shrink-0 text-gray-500" />
        }
        <span className="text-sm font-semibold text-gray-900 flex-1">
          {personName ?? (personId !== null ? `Partícipe ${personId}` : 'Geral')}
        </span>
        <span className="text-xs text-gray-400 mr-1">
          {docs.filter(hasAnyFile).length}/{docs.length}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && (
        <div className="bg-white">
          {docs.map(d => (
            <DocumentRow key={docKey(d)} entry={d} {...callbacks} />
          ))}
        </div>
      )}
    </div>
  )
}

function ReferenteSection({
  refName, docs, callbacks,
}: {
  refName: string | null
  docs: RequiredDocument[]
  callbacks: RowCallbacks
}) {
  const participants = useMemo(() => groupByParticipant(docs), [docs])

  const isGenericSingle = participants.length === 1 && participants[0].personId === null

  return (
    <div>
      {refName && (
        <div className="flex items-center gap-2 mb-3">
          <div className="h-px flex-1 bg-gray-100" />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2">{refName}</span>
          <div className="h-px flex-1 bg-gray-100" />
        </div>
      )}
      {isGenericSingle ? (
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
          {participants[0].docs.map(d => (
            <DocumentRow key={docKey(d)} entry={d} {...callbacks} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {participants.map(p => (
            <ParticipantCard key={p.personId ?? 'null'} {...p} callbacks={callbacks} />
          ))}
        </div>
      )}
    </div>
  )
}

function ActivityGroup({
  activityId, activityName, docs, callbacks,
}: {
  activityId: number
  activityName: string | null
  docs: RequiredDocument[]
  callbacks: RowCallbacks
}) {
  const [open, setOpen] = useState(true)

  const referenteGroups = useMemo(() => {
    const map = new Map<number, RequiredDocument[]>()
    for (const d of docs) {
      if (d.documentoReferenteId === null) continue
      const existing = map.get(d.documentoReferenteId)
      if (existing) existing.push(d)
      else map.set(d.documentoReferenteId, [d])
    }
    return Array.from(map.entries()).map(([refId, rdocs]) => ({
      refId,
      refName: rdocs[0].documentoReferenteName,
      docs: rdocs,
    }))
  }, [docs])

  const total = docs.length
  const done = docs.filter(hasAnyFile).length
  const allDone = done === total

  return (
    <div className={`border rounded-lg overflow-hidden ${allDone ? 'border-green-200' : 'border-gray-200'}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center gap-2 px-4 py-3 text-left transition-colors ${
          allDone ? 'bg-green-50 hover:bg-green-100' : 'bg-gray-50 hover:bg-gray-100'
        }`}
      >
        <Activity className={`w-4 h-4 shrink-0 ${allDone ? 'text-green-600' : 'text-green-500'}`} />
        <span className="text-sm font-semibold text-gray-900 flex-1">
          {activityName ?? `Atividade ${activityId}`}
        </span>
        <span className={`text-xs font-medium mr-1 ${allDone ? 'text-green-600' : 'text-gray-400'}`}>
          {done}/{total}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && (
        <div className="bg-white p-3 space-y-4">
          {referenteGroups.length > 0 ? (
            <>
              {referenteGroups.map(rg => (
                <ReferenteSection key={rg.refId} refName={rg.refName} docs={rg.docs} callbacks={callbacks} />
              ))}
              {docs.filter(d => d.documentoReferenteId === null).map(d => (
                <DocumentRow key={docKey(d)} entry={d} {...callbacks} />
              ))}
            </>
          ) : (
            docs.map(d => <DocumentRow key={docKey(d)} entry={d} {...callbacks} />)
          )}
        </div>
      )}
    </div>
  )
}

function ActivitiesSection({ documents, callbacks }: { documents: RequiredDocument[]; callbacks: RowCallbacks }) {
  const [open, setOpen] = useState(true)

  const activityGroups = useMemo(() => {
    const map = new Map<number, RequiredDocument[]>()
    for (const d of documents) {
      if (d.activityTypeId === null) continue
      const existing = map.get(d.activityTypeId)
      if (existing) existing.push(d)
      else map.set(d.activityTypeId, [d])
    }
    return Array.from(map.entries()).map(([id, docs]) => ({
      id,
      name: docs[0].activityTypeName,
      docs,
    }))
  }, [documents])

  const uniqueDocs = useMemo(() => {
    const map = new Map<string, RequiredDocument>()
    for (const d of documents) {
      const k = docKey(d)
      if (!map.has(k) || (d.isRequired && !map.get(k)!.isRequired)) map.set(k, d)
    }
    return Array.from(map.values())
  }, [documents])

  if (activityGroups.length === 0) return null

  const total = uniqueDocs.length
  const done = uniqueDocs.filter(hasAnyFile).length
  const allDone = done === total

  return (
    <div className={`border rounded-xl overflow-hidden ${allDone ? 'border-green-200' : 'border-gray-200'}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center gap-3 px-5 py-4 text-left transition-colors ${
          allDone ? 'bg-green-50 hover:bg-green-100' : 'bg-gray-50 hover:bg-gray-100'
        }`}
      >
        <Activity className="w-5 h-5 text-green-600 shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900">Atividades do Empreendimento</h3>
          <p className="text-xs text-gray-500 mt-0.5">Documentos exigidos pelas atividades cadastradas no empreendimento</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-medium ${allDone ? 'text-green-600' : 'text-gray-400'}`}>{done}/{total}</span>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
        </div>
      </button>
      {open && (
        <div className="bg-white p-4 space-y-3">
          {activityGroups.map(ag => (
            <ActivityGroup
              key={ag.id}
              activityId={ag.id}
              activityName={ag.name}
              docs={ag.docs}
              callbacks={callbacks}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ParticipantSection({ documents, callbacks }: { documents: RequiredDocument[]; callbacks: RowCallbacks }) {
  const [open, setOpen] = useState(true)
  const participants = useMemo(() => groupByParticipant(documents), [documents])

  if (participants.length === 0) return null

  const total = documents.length
  const done = documents.filter(hasAnyFile).length
  const allDone = done === total

  return (
    <div className={`border rounded-xl overflow-hidden ${allDone ? 'border-green-200' : 'border-gray-200'}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center gap-3 px-5 py-4 text-left transition-colors ${
          allDone ? 'bg-green-50 hover:bg-green-100' : 'bg-gray-50 hover:bg-gray-100'
        }`}
      >
        <Users className="w-5 h-5 text-purple-600 shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900">Partícipes</h3>
          <p className="text-xs text-gray-500 mt-0.5">Documentos pessoais exigidos de cada partícipe</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-medium ${allDone ? 'text-green-600' : 'text-gray-400'}`}>{done}/{total}</span>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
        </div>
      </button>
      {open && (
        <div className="bg-white p-4 space-y-3">
          {participants.map(p => (
            <ParticipantCard key={p.personId ?? 'null'} {...p} callbacks={callbacks} />
          ))}
        </div>
      )}
    </div>
  )
}

function DocumentSection({
  title, subtitle, icon, documents, callbacks, emptyMessage,
}: {
  title: string
  subtitle?: string
  icon: React.ReactNode
  documents: RequiredDocument[]
  callbacks: RowCallbacks
  emptyMessage?: string
}) {
  const [open, setOpen] = useState(true)

  const referenteGroups = useMemo(() => {
    const map = new Map<number, RequiredDocument[]>()
    for (const d of documents) {
      if (d.documentoReferenteId === null) continue
      const existing = map.get(d.documentoReferenteId)
      if (existing) existing.push(d)
      else map.set(d.documentoReferenteId, [d])
    }
    return Array.from(map.entries()).map(([refId, docs]) => ({
      refId,
      refName: docs[0].documentoReferenteName,
      docs,
    }))
  }, [documents])

  const isEmpty = documents.length === 0

  const total = documents.length
  const done = documents.filter(hasAnyFile).length
  const allDone = !isEmpty && done === total

  return (
    <div className={`border rounded-xl overflow-hidden ${allDone ? 'border-green-200' : 'border-gray-200'}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center gap-3 px-5 py-4 text-left transition-colors ${
          allDone ? 'bg-green-50 hover:bg-green-100' : 'bg-gray-50 hover:bg-gray-100'
        }`}
      >
        <div className="shrink-0">{icon}</div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-medium ${allDone ? 'text-green-600' : 'text-gray-400'}`}>
            {done}/{total}
          </span>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
        </div>
      </button>
      {open && (
        <div className="bg-white p-4 space-y-6">
          {isEmpty ? (
            <p className="text-sm text-gray-400 text-center py-2 italic">
              {emptyMessage ?? 'Nenhum documento exigido para esta seção.'}
            </p>
          ) : (
            <>
              {referenteGroups.map(rg => (
                <ReferenteSection
                  key={rg.refId}
                  refName={rg.refName}
                  docs={rg.docs}
                  callbacks={callbacks}
                />
              ))}
              {documents
                .filter(d => d.documentoReferenteId === null)
                .map(d => <DocumentRow key={docKey(d)} entry={d} {...callbacks} />)}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const allDone = done === total && total > 0

  return (
    <div className={`border rounded-xl p-4 ${allDone ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-600">Progresso geral</span>
        <span className={`text-xs font-semibold ${allDone ? 'text-green-600' : 'text-gray-700'}`}>
          {done}/{total} documentos {allDone ? '✓' : ''}
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${allDone ? 'bg-green-500' : 'bg-blue-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function DocumentosStep({ onNext, onBack, onCancel }: WizardStepProps) {
  const { processoId, operationId } = useInscricaoStore()

  const [response, setResponse] = useState<DocumentsStepResponse>({
    processTypeName: null,
    processTypeDocuments: [],
    activityDocuments: [],
  })
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState<string | null>(null)
  const [stagedFiles, setStagedFiles] = useState<Map<string, { doc: RequiredDocument; file: File }>>(new Map())
  const [deleteTarget, setDeleteTarget] = useState<RequiredDocument | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function loadDocuments() {
    if (!processoId) return
    return processRequestService
      .getRequiredDocuments(processoId)
      .then(data => {
        setResponse(data)
      })
      .catch(() => toast.error('Erro ao carregar documentos exigidos.'))
  }

  useEffect(() => {
    setLoading(true)
    loadDocuments().finally(() => setLoading(false))
  }, [processoId]) // eslint-disable-line react-hooks/exhaustive-deps

  function stageFile(doc: RequiredDocument, file: File) {
    setStagedFiles(prev => new Map(prev).set(docKey(doc), { doc, file }))
  }

  function unstageFile(doc: RequiredDocument) {
    setStagedFiles(prev => {
      const next = new Map(prev)
      next.delete(docKey(doc))
      return next
    })
  }

  async function uploadAllStaged(): Promise<boolean> {
    if (!processoId || stagedFiles.size === 0) return true
    let allSucceeded = true
    for (const [key, { doc, file }] of Array.from(stagedFiles.entries())) {
      setUploading(key)
      try {
        const res = await processRequestService.uploadDocument(
          processoId,
          { documentId: doc.documentId, personId: doc.personId, isRequired: doc.isRequired, file },
          operationId,
        )
        toast.success(res.message)
        setStagedFiles(prev => { const n = new Map(prev); n.delete(key); return n })
      } catch (err) {
        allSucceeded = false
        const message = axios.isAxiosError(err)
          ? (err.response?.data?.message ?? 'Erro ao fazer upload do arquivo.')
          : 'Erro ao fazer upload do arquivo.'
        toast.error(message)
      } finally {
        setUploading(null)
      }
    }
    await loadDocuments()
    return allSucceeded
  }

  async function handleConfirmRemove() {
    if (!processoId || !deleteTarget) return
    setIsDeleting(true)
    try {
      const res = await processRequestService.deleteDocument(
        processoId,
        deleteTarget.documentId,
        deleteTarget.personId,
      )
      await loadDocuments()
      toast.success(res.message)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Erro ao remover o documento.')
        : 'Erro ao remover o documento.'
      toast.error(message)
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  async function handleDownload(doc: RequiredDocument) {
    if (!processoId) return
    try {
      const url = await processRequestService.getDocumentDownloadUrl(
        processoId,
        doc.documentId,
        doc.personId,
      )
      window.open(url, '_blank')
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Erro ao obter URL de download.')
        : 'Erro ao obter URL de download.'
      toast.error(message)
    }
  }

  const participantDocs = useMemo(() => {
    const map = new Map<string, RequiredDocument>()
    for (const d of [...response.processTypeDocuments, ...response.activityDocuments]) {
      if (d.personId === null) continue
      const k = docKey(d)
      const existing = map.get(k)
      if (!existing || (d.isRequired && !existing.isRequired)) map.set(k, d)
    }
    return Array.from(map.values())
  }, [response])

  const activityNonPerson = useMemo(
    () => response.activityDocuments.filter(d => d.personId === null),
    [response],
  )

  const processTypeNonPerson = useMemo(() => {
    const activityDocIds = new Set(activityNonPerson.map(d => d.documentId))
    return response.processTypeDocuments.filter(d => d.personId === null && !activityDocIds.has(d.documentId))
  }, [response, activityNonPerson])

  const activityNonPersonUnique = useMemo(() => {
    const map = new Map<string, RequiredDocument>()
    for (const d of activityNonPerson) {
      const k = docKey(d)
      if (!map.has(k) || (d.isRequired && !map.get(k)!.isRequired)) map.set(k, d)
    }
    return Array.from(map.values())
  }, [activityNonPerson])

  const allUniqueDocs = [...participantDocs, ...processTypeNonPerson, ...activityNonPersonUnique]
  const totalDocs = allUniqueDocs.length
  const doneDocs = allUniqueDocs.filter(hasAnyFile).length
  const obrigatoriosPendentes = allUniqueDocs.filter(d => d.isRequired && !hasAnyFile(d) && !stagedFiles.has(docKey(d)))
  const stagedCount = allUniqueDocs.filter(d => !hasAnyFile(d) && stagedFiles.has(docKey(d))).length
  const isBusy = uploading !== null || isDeleting

  const callbacks: RowCallbacks = {
    uploading,
    stagedFiles,
    onStage: stageFile,
    onUnstage: unstageFile,
    onDelete: setDeleteTarget,
    onDownload: handleDownload,
  }

  const hasContent = totalDocs > 0

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-600">Carregando documentos exigidos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Documentos</h2>
        </div>
        <p className="text-sm text-gray-500">
          Clique em uma linha ou arraste o arquivo diretamente. Documentos pré-carregados do cadastro do partícipe já aparecem preenchidos.
        </p>
      </div>

      {totalDocs > 0 && (
        <div className="mb-4">
          <ProgressBar done={doneDocs + stagedCount} total={totalDocs} />
        </div>
      )}

      {obrigatoriosPendentes.length > 0 && (
        <div className="mb-5 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-yellow-900">
                {obrigatoriosPendentes.length} documento(s) obrigatório(s) pendente(s)
              </p>
              <ul className="text-xs text-yellow-800 mt-1 list-disc list-inside space-y-0.5">
                {obrigatoriosPendentes.map(d => (
                  <li key={`${d.documentId}-${d.personId ?? 'null'}`}>
                    [{d.documentId}] {d.documentName ?? '(sem nome)'} — pessoa: {d.personId ?? 'nenhuma'} — referente: {d.documentoReferenteId ?? 'nenhum'} — atividade: {d.activityTypeId ?? 'nenhuma'}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-yellow-700 mt-0.5">
                Envie todos os documentos obrigatórios para avançar para a revisão.
              </p>
            </div>
          </div>
        </div>
      )}

      {hasContent ? (
        <div className="space-y-4">
          <ParticipantSection documents={participantDocs} callbacks={callbacks} />
          <DocumentSection
            title={response.processTypeName ?? 'Tipo de Processo'}
            subtitle="Documentos exigidos pelo tipo de licença desta solicitação"
            icon={<Layers className="w-5 h-5 text-blue-600" />}
            documents={processTypeNonPerson}
            callbacks={callbacks}
            emptyMessage="Todos os documentos deste tipo de licença já constam na seção de Atividades do Empreendimento."
          />
          <ActivitiesSection documents={activityNonPerson} callbacks={callbacks} />
        </div>
      ) : (
        <div className="text-center py-12 text-sm text-gray-400 border border-dashed border-gray-200 rounded-xl">
          Nenhum documento exigido para esta solicitação.
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Remover documento"
        description={`Tem certeza que deseja remover "${deleteTarget?.documentName ?? 'este documento'}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Remover"
        variant="danger"
        loading={isDeleting}
        onConfirm={handleConfirmRemove}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
        <CancelButton onCancel={onCancel} disabled={isBusy} />

        <div className="flex items-center gap-3">
          <SaveProgressButton
            onSave={async () => { await uploadAllStaged() }}
            onNavigate={onCancel}
            disabled={isBusy}
            loading={isBusy}
          />
          <button
            onClick={async () => { await uploadAllStaged(); onBack() }}
            disabled={isBusy}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>
          <button
            onClick={async () => { const ok = await uploadAllStaged(); if (ok) onNext() }}
            disabled={obrigatoriosPendentes.length > 0 || isBusy}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            Próximo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
