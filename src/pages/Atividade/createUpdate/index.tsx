import { useNavigate, useParams } from 'react-router-dom'
import { AtividadeWizard } from '@components/AtividadeWizard'
import { useAtividadeStore } from '@stores/atividade.store'
import { ROUTES } from '@constants/routes'

export default function AtividadeCreateUpdatePage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const activityId = id ? Number(id) : undefined
  const { reset } = useAtividadeStore()

  function handleSuccess() {
    reset()
    navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.LIST)
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <AtividadeWizard activityId={activityId} onSuccess={handleSuccess} />
    </div>
  )
}
