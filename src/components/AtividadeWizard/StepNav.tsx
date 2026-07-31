import { ChevronLeft, ChevronRight, Save } from 'lucide-react'

interface StepNavProps {
  isFirst: boolean
  isLast: boolean
  saving?: boolean
  onCancel: () => void
  onBack: () => void
  onNext: () => void
}

export function StepNav({ isFirst, isLast, saving = false, onCancel, onBack, onNext }: StepNavProps) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
      <button
        onClick={onCancel}
        className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg transition-colors cursor-pointer"
      >
        Cancelar
      </button>

      <div className="flex items-center gap-3">
        {!isFirst && (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>
        )}

        {!isLast ? (
          <button
            onClick={onNext}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-green-700 text-white hover:bg-green-800 rounded-lg transition-colors cursor-pointer"
          >
            Próximo
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onNext}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 text-sm bg-green-700 text-white hover:bg-green-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Salvar
          </button>
        )}
      </div>
    </div>
  )
}
