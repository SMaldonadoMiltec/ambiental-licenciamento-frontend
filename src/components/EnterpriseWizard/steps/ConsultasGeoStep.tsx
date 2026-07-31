import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEmpreendimentoStore } from '@stores/empreendimento.store'
import { ConsultasGeoStep as ConsultasGeoPanel } from '@components/ConsultasGeoStep'

interface ConsultasGeoStepProps {
  onNext: () => void
  onBack: () => void
}

export function ConsultasGeoStep({ onNext, onBack }: ConsultasGeoStepProps) {
  const { enterpriseId, mapaUrlCruzamento } = useEmpreendimentoStore()


  return (
    <div className="p-6">
      <ConsultasGeoPanel enterpriseId={enterpriseId} mapaUrlCruzamento={mapaUrlCruzamento} />

      <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Anterior
        </button>
        <button
          type="button"
          onClick={onNext}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors"
        >
          Próximo
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
