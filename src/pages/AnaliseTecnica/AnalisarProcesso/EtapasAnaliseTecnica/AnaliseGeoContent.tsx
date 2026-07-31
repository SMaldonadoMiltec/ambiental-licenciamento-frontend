import { ConsultasGeoStep } from '@components/ConsultasGeoStep'
import { EmptyState, type EtapaContentProps } from './types'

export default function AnaliseGeoContent({ review }: EtapaContentProps) {
  const { enterpriseSection } = review

  if (!enterpriseSection)
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <EmptyState />
      </div>
    )

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <ConsultasGeoStep
        enterpriseId={enterpriseSection.enterpriseId}
        mapaUrlCruzamento={enterpriseSection.mapaUrlCruzamento}
        readOnly
      />
    </div>
  )
}
