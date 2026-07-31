import { useTipoProcessoStore } from '@stores/tipoProcesso.store'
import { StepNav } from '@components/AtividadeWizard/StepNav'
import { SearchableSelector } from '@components/TipoProcessoWizard/SearchableSelector'
import type { TipoProcessoDependency } from '@services/tipoProcesso.service'

interface DependenciasStepProps {
  isFirst: boolean
  isLast: boolean
  onNext: () => void
  onBack: () => void
  onCancel: () => void
  allDeps: TipoProcessoDependency[]
}

export function DependenciasStep({
  isFirst,
  isLast,
  onNext,
  onBack,
  onCancel,
  allDeps,
}: DependenciasStepProps) {
  const { selectedDeps, setSelectedDeps } = useTipoProcessoStore()

  function toggleDep(dep: TipoProcessoDependency) {
    setSelectedDeps(
      selectedDeps.some((d) => d.id === dep.id)
        ? selectedDeps.filter((d) => d.id !== dep.id)
        : [...selectedDeps, dep],
    )
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Selecione os tipos de processo dos quais este depende.</p>
          <SearchableSelector<TipoProcessoDependency>
            placeholder="Buscar tipo de processo..."
            fetchPage={async (search, page) => {
              const filtered = allDeps.filter(
                (d) =>
                  d.display.toLowerCase().includes(search.toLowerCase()) ||
                  (d.acronym ?? '').toLowerCase().includes(search.toLowerCase()),
              )
              const pageSize = 10
              const start = (page - 1) * pageSize
              return { items: filtered.slice(start, start + pageSize), totalItems: filtered.length }
            }}
            renderItem={(item) => <span className="text-sm text-gray-700">{item.display}</span>}
            isSelected={(item) => selectedDeps.some((d) => d.id === item.id)}
            onToggle={toggleDep}
          />
          {selectedDeps.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-medium text-gray-500 mb-2">Selecionados ({selectedDeps.length}):</p>
              <div className="flex flex-wrap gap-2">
                {selectedDeps.map((d) => (
                  <span
                    key={d.id}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded text-xs"
                  >
                    {d.display}
                    <button
                      onClick={() => toggleDep(d)}
                      className="ml-1 text-green-600 hover:text-green-900 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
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
