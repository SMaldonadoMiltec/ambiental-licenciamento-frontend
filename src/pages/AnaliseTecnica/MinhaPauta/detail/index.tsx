import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { ROUTES } from '@constants/routes'
import { processRequestService, type ReviewResponse } from '@services/processRequest.service'
import { ProcessoDetailView } from '@components/ProcessoDetailView'
import { getApiError } from '@utils/error'

export default function MinhaPautaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const processoId = Number(id)

  const [review, setReview] = useState<ReviewResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!processoId) return
    processRequestService
      .getReview(processoId)
      .then(setReview)
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar o processo.')))
      .finally(() => setLoading(false))
  }, [processoId])

  if (loading) {
    return (
      <div className="content-area flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

  if (!review) {
    return (
      <div className="content-area p-6">
        <p className="text-gray-500">Processo não encontrado.</p>
      </div>
    )
  }

  return (
    <ProcessoDetailView
      review={review}
      processoId={processoId}
      backRoute={ROUTES.ANALISE.MINHA_PAUTA.LIST}
      showFormalizacao
    />
  )
}
