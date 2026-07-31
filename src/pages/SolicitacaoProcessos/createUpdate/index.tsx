import { useNavigate, useParams } from 'react-router-dom'
import { SolicitacaoProcessoWizard } from '@components/SolicitacaoProcessoWizard'
import { useInscricaoStore } from '@stores/inscricao.store'
import { ROUTES } from '@constants/routes'

export default function SolicitacaoProcessoCreateUpdatePage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const processoId = id ? Number(id) : undefined
  const { reset } = useInscricaoStore()

  function handleSuccess() {
    reset()
    navigate(ROUTES.SOLICITACAO_PROCESSOS.LIST)
  }

  function handleCancel() {
    reset()
    navigate(ROUTES.SOLICITACAO_PROCESSOS.LIST)
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">
      <SolicitacaoProcessoWizard
        processoId={processoId}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
      />
    </div>
  )
}
