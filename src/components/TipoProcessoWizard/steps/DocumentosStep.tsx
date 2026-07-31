import { X } from 'lucide-react'
import { useTipoProcessoStore } from '@stores/tipoProcesso.store'
import { StepNav } from '@components/AtividadeWizard/StepNav'
import { SearchableSelector } from '@components/TipoProcessoWizard/SearchableSelector'
import { tipoProcessoService } from '@services/tipoProcesso.service'
import type { DocumentOption } from '@services/tipoProcesso.service'

interface DocumentosStepProps {
  isFirst: boolean
  isLast: boolean
  onNext: () => void
  onBack: () => void
  onCancel: () => void
}

export function DocumentosStep({
  isFirst,
  isLast,
  onNext,
  onBack,
  onCancel,
}: DocumentosStepProps) {
  const { selectedDocs, setSelectedDocs } = useTipoProcessoStore()

  function toggleDoc(doc: DocumentOption) {
    setSelectedDocs(
      selectedDocs.some((d) => d.id === doc.id)
        ? selectedDocs.filter((d) => d.id !== doc.id)
        : [...selectedDocs, { id: doc.id, name: doc.name, required: false, isStudy: doc.isStudy }],
    )
  }

  function toggleDocRequired(id: number) {
    setSelectedDocs(selectedDocs.map((d) => (d.id === id ? { ...d, required: !d.required } : d)))
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Selecione os documentos necessários e indique quais são obrigatórios.</p>
          <SearchableSelector<DocumentOption>
            placeholder="Buscar documento..."
            fetchPage={async (search, page) => {
              const res = await tipoProcessoService.searchDocuments(search, page, 10)
              return { items: res.data, totalItems: res.totalItems }
            }}
            renderItem={(item) => (
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{item.name}</p>
                  {item.description && <p className="text-xs text-gray-400">{item.description}</p>}
                </div>
                {item.isStudy && (
                  <span className="shrink-0 px-1.5 py-0.5 text-xs font-medium bg-blue-900 text-white rounded">
                    Estudo
                  </span>
                )}
              </div>
            )}
            isSelected={(item) => selectedDocs.some((d) => d.id === item.id)}
            onToggle={toggleDoc}
          />
          {selectedDocs.length > 0 && (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-medium text-gray-500">Selecionados ({selectedDocs.length}):</p>
              <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
                {selectedDocs.map((d) => (
                  <div key={d.id} className="flex items-center gap-3 px-4 py-2.5">
                    <div className="flex-1 flex items-center gap-2 min-w-0">
                      <span className="text-sm text-gray-700 truncate">{d.name}</span>
                      {d.isStudy && (
                        <span className="shrink-0 px-1.5 py-0.5 text-xs font-medium bg-blue-900 text-white rounded">
                          Estudo
                        </span>
                      )}
                    </div>
                    <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={d.required}
                        onChange={() => toggleDocRequired(d.id)}
                        className="w-4 h-4 accent-red-800 cursor-pointer"
                      />
                      Obrigatório
                    </label>
                    <button
                      onClick={() => toggleDoc({ id: d.id, name: d.name, description: null, isStudy: d.isStudy })}
                      className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <StepNav isFirst={isFirst} isLast={isLast} onCancel={onCancel} onBack={onBack} onNext={onNext} />
    </div>
  )
}
