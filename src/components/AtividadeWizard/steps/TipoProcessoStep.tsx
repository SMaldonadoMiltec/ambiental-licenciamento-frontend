import { useState } from 'react'
import { Trash2, ChevronDown, LayoutGrid, List } from 'lucide-react'
import { useAtividadeStore } from '@stores/atividade.store'
import type { RelatedItemRow, ProcessTypeRow } from '@stores/atividade.store'
import { StepNav } from '@components/AtividadeWizard/StepNav'
import { RelatedItemSection } from '@components/AtividadeWizard/RelatedItemSection'
import { atividadeService } from '@services/atividade.service'
import type { TipoProcessoListItem, DocumentOption, DeterminantOption } from '@services/tipoProcesso.service'

interface TipoProcessoStepProps {
  isFirst: boolean
  isLast: boolean
  onSave: () => void
  onBack: () => void
  onCancel: () => void
  saving: boolean
  processTypeOptions: TipoProcessoListItem[]
  allDocumentOptions: DocumentOption[]
  allDeterminantOptions: DeterminantOption[]
}

export function TipoProcessoStep({
  isFirst,
  isLast,
  onSave,
  onBack,
  onCancel,
  saving,
  processTypeOptions,
  allDocumentOptions,
  allDeterminantOptions,
}: TipoProcessoStepProps) {
  const { processTypeRows, setProcessTypeRows, genKey, originalItemsByPtId } = useAtividadeStore()

  const [collapsedPts, setCollapsedPts] = useState<Set<number>>(new Set())
  const [ptLayout, setPtLayout] = useState<'grid' | 'list'>('grid')

  const usedProcessTypeIds = processTypeRows.map((p) => p.processTypeId)


  function toggleCollapse(key: number) {
    setCollapsedPts((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function addProcessType() {
    setProcessTypeRows((prev) => [
      ...prev,
      {
        _key: genKey(),
        processTypeId: 0,
        processTypeName: '',
        documents: [],
        studyTypes: [],
        determinants: [],
      },
    ])
  }

  function removeProcessType(key: number) {
    setProcessTypeRows((prev) => prev.filter((r) => r._key !== key))
  }

  function saveCurrentPtItems(currentRow: ProcessTypeRow) {
    const currentPtId = currentRow.processTypeId
    const existingOriginal = originalItemsByPtId[currentPtId]
    
    const allCurrentDocs = existingOriginal 
      ? [...existingOriginal.documents, ...currentRow.documents.filter(d => !d.isPreloaded && !existingOriginal.documents.some(od => od.id === d.id))]
      : currentRow.documents
    const allCurrentStudies = existingOriginal
      ? [...existingOriginal.studyTypes, ...currentRow.studyTypes.filter(s => !s.isPreloaded && !existingOriginal.studyTypes.some(os => os.id === s.id))]
      : currentRow.studyTypes
    const allCurrentDets = existingOriginal
      ? [...existingOriginal.determinants, ...currentRow.determinants.filter(d => !d.isPreloaded && !existingOriginal.determinants.some(od => od.id === d.id))]
      : currentRow.determinants

    const store = useAtividadeStore.getState()
    store.originalItemsByPtId[currentPtId] = {
      documents: allCurrentDocs,
      studyTypes: allCurrentStudies,
      determinants: allCurrentDets,
    }
  }

  async function fetchPreloadedItems(ptId: number): Promise<{ documents: RelatedItemRow[], studyTypes: RelatedItemRow[], determinants: RelatedItemRow[] }> {
    try {
      const preload = await atividadeService.getProcessTypePreload(ptId)
      return {
        documents: preload.documents
          .filter((d) => {
            const opt = allDocumentOptions.find((o) => o.id === d.id)
            return opt && !opt.isStudy
          })
          .map((d) => {
            const opt = allDocumentOptions.find((o) => o.id === d.id)
            return { id: d.id, name: opt?.name ?? String(d.id), required: d.required, isPreloaded: true }
          }),
        studyTypes: preload.documents
          .filter((d) => {
            const opt = allDocumentOptions.find((o) => o.id === d.id)
            return opt && opt.isStudy
          })
          .map((d) => {
            const opt = allDocumentOptions.find((o) => o.id === d.id)
            return { id: d.id, name: opt?.name ?? String(d.id), required: d.required, isPreloaded: true }
          }),
        determinants: preload.determinants.map((d) => {
          const opt = allDeterminantOptions.find((o) => o.id === d.id)
          return { id: d.id, name: opt?.title ?? String(d.id), required: d.required, isPreloaded: true }
        }),
      }
    } catch {
      return { documents: [], studyTypes: [], determinants: [] }
    }
  }

  async function loadPtItems(ptId: number) {
    const saved = originalItemsByPtId[ptId]
    if (saved) {
      return saved
    }
    return await fetchPreloadedItems(ptId)
  }

  async function replaceCardWithNewPt(oldCardKey: number, newPtId: number) {
    const found = processTypeOptions.find((p) => p.id === newPtId)
    const items = await loadPtItems(newPtId)

    setProcessTypeRows((prev) => {
      const filtered = prev.filter((r) => r._key !== oldCardKey)
      return [
        ...filtered,
        {
          _key: genKey(),
          processTypeId: newPtId,
          processTypeName: found?.name ?? '',
          ...items,
        },
      ]
    })
  }

  async function updateCardWithNewPt(cardKey: number, newPtId: number) {
    const found = processTypeOptions.find((p) => p.id === newPtId)
    const items = await loadPtItems(newPtId)

    setProcessTypeRows((prev) =>
      prev.map((r) =>
        r._key === cardKey
          ? { ...r, processTypeId: newPtId, processTypeName: found?.name ?? '', ...items }
          : r,
      ),
    )
  }

  function clearCard(cardKey: number) {
    setProcessTypeRows((prev) =>
      prev.map((r) =>
        r._key === cardKey
          ? { ...r, processTypeId: 0, processTypeName: '', documents: [], studyTypes: [], determinants: [] }
          : r,
      ),
    )
  }

  async function changeProcessType(key: number, ptId: number) {
    const currentRow = processTypeRows.find((r) => r._key === key)
    if (!currentRow) return
    
    if (ptId === 0) {
      clearCard(key)
      return
    }

    const isOriginalCard = currentRow.processTypeId > 0 && originalItemsByPtId[currentRow.processTypeId] !== undefined
    const isChangingPt = currentRow.processTypeId !== ptId
    
    if (currentRow.processTypeId > 0) {
      saveCurrentPtItems(currentRow)
    }

    if (isOriginalCard && isChangingPt) {
      await replaceCardWithNewPt(key, ptId)
      return
    }

    await updateCardWithNewPt(key, ptId)
  }


  function addRelatedItem(
    ptKey: number,
    field: 'documents' | 'studyTypes' | 'determinants',
    item: { id: number; name: string },
  ) {
    setProcessTypeRows((prev) =>
      prev.map((r) =>
        r._key === ptKey
          ? { ...r, [field]: [...r[field], { ...item, required: false, isPreloaded: false }] }
          : r,
      ),
    )
  }

  function removeRelatedItem(
    ptKey: number,
    field: 'documents' | 'studyTypes' | 'determinants',
    itemId: number,
  ) {
    setProcessTypeRows((prev) =>
      prev.map((r) =>
        r._key === ptKey ? { ...r, [field]: r[field].filter((i) => i.id !== itemId) } : r,
      ),
    )
  }

  function toggleRelatedRequired(
    ptKey: number,
    field: 'documents' | 'studyTypes' | 'determinants',
    itemId: number,
  ) {
    setProcessTypeRows((prev) =>
      prev.map((r) =>
        r._key === ptKey
          ? {
              ...r,
              [field]: r[field].map((i) => (i.id === itemId ? { ...i, required: !i.required } : i)),
            }
          : r,
      ),
    )
  }


  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 sm:space-y-8">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-gray-500">Configure os tipos de processo vinculados à atividade.</p>
          <div className="hidden xl:flex items-center gap-1 border border-slate-200 rounded-lg p-0.5 bg-slate-50">
            <button
              onClick={() => setPtLayout('grid')}
              title="Colunas"
              className={`p-1.5 rounded cursor-pointer transition-colors ${
                ptLayout === 'grid' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPtLayout('list')}
              title="Lista"
              className={`p-1.5 rounded cursor-pointer transition-colors ${
                ptLayout === 'list' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCollapsedPts(new Set())}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Expandir Todos
          </button>
          <button
            onClick={() => setCollapsedPts(new Set(processTypeRows.map((r) => r._key)))}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Recolher Todos
          </button>
        </div>

        {processTypeRows.map((pt, ptIndex) => {
          const availablePts = processTypeOptions.filter(
            (p) => !usedProcessTypeIds.includes(p.id) || p.id === pt.processTypeId,
          )
          const availableDocs = allDocumentOptions.filter(
            (d) => !d.isStudy && !pt.documents.some((pd) => pd.id === d.id),
          )
          const availableStudies = allDocumentOptions.filter(
            (d) => d.isStudy && !pt.studyTypes.some((ps) => ps.id === d.id),
          )
          const availableDets = allDeterminantOptions.filter(
            (d) => !pt.determinants.some((pd) => pd.id === d.id),
          )

          return (
            <div key={pt._key} className="relative">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-md">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 px-3 py-3 sm:px-4 bg-slate-100 border-b border-slate-200">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => toggleCollapse(pt._key)}
                    className="shrink-0 p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    title={collapsedPts.has(pt._key) ? 'Expandir' : 'Recolher'}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        collapsedPts.has(pt._key) ? '-rotate-90' : ''
                      }`}
                    />
                  </button>

                  <span className="shrink-0 w-6 h-6 rounded-full bg-slate-500 text-white text-xs font-bold flex items-center justify-center">
                    {ptIndex + 1}
                  </span>

                  <select
                    value={pt.processTypeId}
                    onChange={(e) => changeProcessType(pt._key, Number(e.target.value))}
                    className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-300 cursor-pointer min-w-0"
                  >
                    <option value={0}>Selecione o tipo de processo</option>
                    {pt.processTypeId > 0 && !availablePts.some((p) => p.id === pt.processTypeId) && (
                      <option value={pt.processTypeId}>
                        {processTypeOptions.find((p) => p.id === pt.processTypeId)?.name ?? pt.processTypeName}
                      </option>
                    )}
                    {availablePts.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  </div>

                  <button
                    onClick={() => removeProcessType(pt._key)}
                    className="shrink-0 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer sm:ml-0"
                    title="Remover tipo de processo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                    collapsedPts.has(pt._key) ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div
                      className={`relative ${
                        ptLayout === 'grid'
                          ? 'flex flex-col divide-y divide-slate-200 xl:grid xl:grid-cols-3 xl:divide-y-0 xl:divide-x'
                          : 'flex flex-col divide-y divide-slate-200'
                      } ${pt.processTypeId === 0 ? 'min-h-[8rem]' : ''}`}
                    >
                      {pt.processTypeId === 0 && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-b-xl backdrop-blur-sm bg-white/40 border border-white/50">
                          <p className="text-sm font-medium text-slate-500">
                            Selecione um tipo de processo para continuar
                          </p>
                        </div>
                      )}

                      <RelatedItemSection
                        title="Documentos"
                        color="blue"
                        items={pt.documents}
                        options={availableDocs.map((d) => ({ id: d.id, name: d.name }))}
                        onAdd={(item) => addRelatedItem(pt._key, 'documents', item)}
                        onRemove={(id) => removeRelatedItem(pt._key, 'documents', id)}
                        onToggleRequired={(id) => toggleRelatedRequired(pt._key, 'documents', id)}
                      />
                      <RelatedItemSection
                        title="Tipos de Estudo"
                        color="emerald"
                        items={pt.studyTypes}
                        options={availableStudies.map((d) => ({ id: d.id, name: d.name }))}
                        onAdd={(item) => addRelatedItem(pt._key, 'studyTypes', item)}
                        onRemove={(id) => removeRelatedItem(pt._key, 'studyTypes', id)}
                        onToggleRequired={(id) => toggleRelatedRequired(pt._key, 'studyTypes', id)}
                      />
                      <RelatedItemSection
                        title="Determinante"
                        color="amber"
                        showRequired={false}
                        items={pt.determinants}
                        options={availableDets.map((d) => ({ id: d.id, name: d.title }))}
                        onAdd={(item) => addRelatedItem(pt._key, 'determinants', item)}
                        onRemove={(id) => removeRelatedItem(pt._key, 'determinants', id)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {processTypeOptions.length > usedProcessTypeIds.length && (
          <div className="flex justify-end">
            <button
              onClick={addProcessType}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-green-700 border border-green-600 rounded-lg hover:bg-green-50 transition-colors cursor-pointer"
            >
              + Adicionar Tipo de Processo
            </button>
          </div>
        )}
      </div>

      <StepNav
        isFirst={isFirst}
        isLast={isLast}
        saving={saving}
        onCancel={onCancel}
        onBack={onBack}
        onNext={onSave}
      />
    </div>
  )
}
