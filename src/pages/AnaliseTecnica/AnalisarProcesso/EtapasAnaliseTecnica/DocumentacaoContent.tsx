import { useState } from 'react'
import { FileText, Eye, Download, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { processRequestService, type RequiredDocument } from '@services/processRequest.service'
import { enterpriseService } from '@services/enterprise.service'
import { Tabs } from '@components/Tabs'
import { EmptyState, type EtapaContentProps } from './types'

const FILE_UNAVAILABLE = 'O arquivo não está disponível para visualização ou download.'

export default function DocumentacaoContent({ review, processoId }: EtapaContentProps) {
  const [loadingKey, setLoadingKey] = useState<string | null>(null)
  const [regLoadingKey, setRegLoadingKey] = useState<string | null>(null)

  async function handleDocAction(documentId: number, personId: number | null) {
    const key = `${documentId}-${personId ?? 'null'}`
    setLoadingKey(key)
    try {
      const url = await processRequestService.getDocumentDownloadUrl(processoId, documentId, personId)
      window.open(url, '_blank')
    } catch {
      toast.error(FILE_UNAVAILABLE)
    } finally {
      setLoadingKey(null)
    }
  }

  async function handleRegDoc(docId: number) {
    if (!review.enterpriseSection) return
    setRegLoadingKey(String(docId))
    try {
      const url = await enterpriseService.getRegularizationDocumentDownloadUrl(
        review.enterpriseSection.enterpriseId,
        docId,
      )
      window.open(url, '_blank')
    } catch {
      toast.error(FILE_UNAVAILABLE)
    } finally {
      setRegLoadingKey(null)
    }
  }

  function DocRow({ doc }: { doc: RequiredDocument }) {
    const key = `${doc.documentId}-${doc.personId ?? 'null'}`
    const hasFile = !!(doc.uploadedArquivo || doc.preloadedArquivo)
    const fileName = doc.uploadedArquivo || doc.preloadedArquivo || null
    return (
      <div className="py-2 border-b border-gray-50 last:border-0">
        <div className="flex items-center gap-3">
          <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="text-sm text-gray-700 flex-1 truncate">{doc.documentName ?? '—'}</span>
          <span
            className={`text-xs px-1.5 py-0.5 rounded font-medium shrink-0 ${
              doc.isRequired ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {doc.isRequired ? 'Obrigatório' : 'Opcional'}
          </span>
          {doc.situacaoDocumento && (
            <span className="text-xs px-1.5 py-0.5 rounded font-medium shrink-0 bg-blue-50 text-blue-700">
              {doc.situacaoDocumento}
            </span>
          )}
          {hasFile && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => handleDocAction(doc.documentId, doc.personId)}
                disabled={loadingKey === key}
                title="Visualizar documento"
                className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50"
              >
                {loadingKey === key ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                onClick={() => handleDocAction(doc.documentId, doc.personId)}
                disabled={loadingKey === key}
                title="Baixar documento"
                className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
        {fileName && (
          <p className="mt-0.5 ml-[calc(0.875rem+0.75rem)] text-xs text-gray-400 truncate">{fileName}</p>
        )}
      </div>
    )
  }

  const ptDocs = review.documents?.processTypeDocuments ?? []
  const actDocs = review.documents?.activityDocuments ?? []
  const allParticipants = [
    ...(review.participants?.enterpriseParticipants ?? []),
    ...(review.participants?.requestParticipants ?? []),
  ]

  const allDocs = (() => {
    const combined = [...ptDocs, ...actDocs]
    const map = new Map<string, RequiredDocument>()
    for (const doc of combined) {
      const k = `${doc.documentId}-${doc.personId ?? 'null'}`
      const existing = map.get(k)
      if (!existing || (!existing.uploadedArquivo && !existing.preloadedArquivo)) map.set(k, doc)
    }
    return Array.from(map.values())
  })()

  const actDocsNoPerson = actDocs.filter((d) => d.personId === null)
  const actDocIdSet = new Set(actDocsNoPerson.map((d) => d.documentId))
  const ptDocsNoPerson = ptDocs.filter((d) => d.personId === null && !actDocIdSet.has(d.documentId))

  const activityDocGroups = (() => {
    const map = new Map<number, { typeName: string | null; docs: RequiredDocument[] }>()
    for (const d of actDocsNoPerson) {
      if (d.activityTypeId !== null) {
        const g = map.get(d.activityTypeId!)
        if (g) g.docs.push(d)
        else map.set(d.activityTypeId!, { typeName: d.activityTypeName, docs: [d] })
      }
    }
    return Array.from(map.entries()).map(([id, v]) => ({ id, ...v }))
  })()

  const referenteGroups = (() => {
    const map = new Map<number, { refName: string | null; docs: RequiredDocument[] }>()
    const ungrouped: RequiredDocument[] = []
    for (const d of ptDocsNoPerson) {
      if (d.documentoReferenteId !== null) {
        const g = map.get(d.documentoReferenteId!)
        if (g) g.docs.push(d)
        else map.set(d.documentoReferenteId!, { refName: d.documentoReferenteName, docs: [d] })
      } else ungrouped.push(d)
    }
    return { groups: Array.from(map.entries()).map(([id, v]) => ({ id, ...v })), ungrouped }
  })()

  const tabs = [
    { key: 'participes', label: 'Partícipes', badge: allParticipants.length },
    { key: 'processo', label: 'Tipo de Processo' },
    { key: 'atividades', label: 'Atividades', badge: activityDocGroups.length },
    ...(review.regularizationDocuments.length > 0
      ? [{ key: 'regularizacao', label: 'Regularização', badge: review.regularizationDocuments.length }]
      : []),
  ]

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <Tabs tabs={tabs}>
        {(active) => (
          <div className="px-6 pb-6">
            {active === 'participes' && (
              allParticipants.length === 0 ? <EmptyState /> : (
                <div className="space-y-3">
                  {allParticipants.map((p) => {
                    const docs = allDocs.filter((d) => d.personId === p.personId)
                    return (
                      <div key={`${p.personId}-${p.roleId}`} className="border border-gray-100 rounded-lg overflow-hidden">
                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-800">{p.name ?? '—'}</span>
                          {p.document && <span className="text-xs font-mono text-gray-500">{p.document}</span>}
                          {p.roleName && (
                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
                              {p.roleName}
                            </span>
                          )}
                        </div>
                        {docs.length > 0 ? (
                          <div className="px-4 py-2">
                            {docs.map((doc) => (
                              <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} />
                            ))}
                          </div>
                        ) : (
                          <div className="px-4 py-3">
                            <p className="text-xs text-gray-400 italic">Nenhum documento vinculado.</p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            )}

            {active === 'processo' && (
              ptDocsNoPerson.length === 0 ? <EmptyState /> : (
                <div className="space-y-3">
                  {referenteGroups.groups.map((g) => (
                    <div key={g.id} className="border border-gray-100 rounded-lg overflow-hidden">
                      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                          {g.refName ?? `Referência ${g.id}`}
                        </p>
                      </div>
                      <div className="px-4 py-2">
                        {g.docs.map((doc) => (
                          <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} />
                        ))}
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
                        {referenteGroups.ungrouped.map((doc) => (
                          <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            )}

            {active === 'atividades' && (
              activityDocGroups.length === 0 ? <EmptyState /> : (
                <div className="space-y-3">
                  {activityDocGroups.map((g) => (
                    <div key={g.id} className="border border-gray-100 rounded-lg overflow-hidden">
                      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                          {g.typeName ?? `Atividade ${g.id}`}
                        </p>
                      </div>
                      <div className="px-4 py-2">
                        {g.docs.map((doc) => (
                          <DocRow key={`${doc.documentId}-${doc.personId ?? 'null'}`} doc={doc} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {active === 'regularizacao' && (
              <div className="space-y-1.5">
                {review.regularizationDocuments.map((d) => (
                  <div key={d.id} className="flex items-center gap-2 border border-gray-100 rounded-lg px-3 py-2">
                    <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm text-gray-700">{d.layerName || '—'}</span>
                      {d.originalFileName && (
                        <span className="block text-xs text-gray-400 truncate">{d.originalFileName}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleRegDoc(d.id)}
                        disabled={regLoadingKey === String(d.id)}
                        className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50"
                      >
                        {regLoadingKey === String(d.id) ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => handleRegDoc(d.id)}
                        disabled={regLoadingKey === String(d.id)}
                        className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Tabs>
    </div>
  )
}
